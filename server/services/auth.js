import { promisify } from "node:util";
import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
  createHmac,
} from "node:crypto";

const scrypt = promisify(scryptCallback);
if (process.env.NODE_ENV === "production" && !process.env.AUTH_SECRET) {
  throw new Error("AUTH_SECRET must be set in production.");
}
const key = process.env.AUTH_SECRET || "Opportune-development-secret-change-me";
const encode = (value) =>
  Buffer.from(JSON.stringify(value)).toString("base64url");

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = await scrypt(password, salt, 64);
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(password, stored) {
  const [salt, hash] = (stored || "").split(":");
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = await scrypt(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function issueToken(user) {
  const payload = encode({
    sub: user.id,
    role: user.role,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  });
  const signature = createHmac("sha256", key)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function requireAuth(...roles) {
  return (req, res, next) => {
    try {
      const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
      const [payload, signature] = (token || "").split(".");
      const expected = createHmac("sha256", key)
        .update(payload || "")
        .digest();
      const actual = Buffer.from(signature || "", "base64url");
      if (
        !actual.length ||
        actual.length !== expected.length ||
        !timingSafeEqual(expected, actual)
      )
        return res.status(401).json({ error: "Please sign in to continue" });
      const claims = JSON.parse(Buffer.from(payload, "base64url").toString());
      if (claims.exp < Date.now())
        return res
          .status(401)
          .json({ error: "Your session expired. Please sign in again." });
      if (roles.length && !roles.includes(claims.role))
        return res
          .status(403)
          .json({ error: "This action requires a different account type" });
      req.auth = claims;
      next();
    } catch {
      res.status(401).json({ error: "Please sign in to continue" });
    }
  };
}
