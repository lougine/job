import { Router } from "express";
import { createHash, randomBytes } from "node:crypto";
import mongoose from "mongoose";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import {
  hashPassword,
  issueToken,
  requireAuth,
  verifyPassword,
} from "../services/auth.js";
import { getAllowedClientOrigins } from "../services/clientOrigins.js";
import { canSendMail, sendPasswordReset } from "../services/mailer.js";

const router = Router();
const googleClient = new OAuth2Client();
const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  company: user.company,
  title: user.headline,
  school: user.education,
  skills: user.skills || [],
  resume: user.resume || {},
});
const requireDatabase = (_req, res, next) =>
  mongoose.connection.readyState === 1
    ? next()
    : res.status(503).json({
        error:
          "Account services need a MongoDB connection. Set MONGODB_URI and restart the API.",
      });

router.post("/register", requireDatabase, async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      company,
      headline,
      location,
      skills,
      education,
    } = req.body;
    if (
      !name ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "") ||
      !password ||
      password.length < 8 ||
      !["candidate", "employer"].includes(role) ||
      (role === "employer" && !company)
    ) {
      return res.status(400).json({
        error:
          "Enter your name, a valid email, account type, and a password of at least 8 characters.",
      });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing)
      return res.status(409).json({
        error: "An account already uses that email. Sign in instead.",
      });
    const user = await User.create({
      name,
      email,
      passwordHash: await hashPassword(password),
      role,
      company,
      headline,
      location,
      skills,
      education,
    });
    res.status(201).json({ user: publicUser(user), token: issueToken(user) });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/login", requireDatabase, async (req, res) => {
  try {
    const user = await User.findOne({
      email: (req.body.email || "").toLowerCase(),
    }).select("+passwordHash");
    if (!user || !(await verifyPassword(req.body.password, user.passwordHash)))
      return res.status(401).json({ error: "Email or password is incorrect." });
    res.json({ user: publicUser(user), token: issueToken(user) });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/google", requireDatabase, async (req, res) => {
  try {
    const origin = req.get("origin");
    if (origin && !getAllowedClientOrigins().has(origin))
      return res
        .status(403)
        .json({ error: "Google sign-in must start from Launchpad." });
    if (!process.env.GOOGLE_CLIENT_ID)
      return res
        .status(503)
        .json({ error: "Google sign-in is not configured on the server yet." });
    const { credential, role, company, mode = "login" } = req.body;
    if (!["login", "signup"].includes(mode))
      return res
        .status(400)
        .json({ error: "Choose sign in or sign up to continue." });
    if (
      mode === "signup" &&
      (!["candidate", "employer"].includes(role) ||
        (role === "employer" && !company?.trim()))
    ) {
      return res.status(400).json({
        error:
          "Choose an employee or employer account type before continuing with Google.",
      });
    }
    if (!credential)
      return res
        .status(400)
        .json({ error: "Google did not return a sign-in credential." });
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const claims = ticket.getPayload();
    if (!claims?.sub || !claims.email || !claims.email_verified)
      return res
        .status(401)
        .json({ error: "Google could not verify this email address." });

    let user = await User.findOne({ googleId: claims.sub });
    if (!user) {
      const existingEmail = await User.findOne({
        email: claims.email.toLowerCase(),
      });
      const googleAuthoritativeEmail =
        claims.email.toLowerCase().endsWith("@gmail.com") || Boolean(claims.hd);
      if (
        existingEmail &&
        (!googleAuthoritativeEmail ||
          (existingEmail.googleId && existingEmail.googleId !== claims.sub))
      ) {
        return res.status(409).json({
          error:
            "An account already uses this email. Sign in with that account first.",
        });
      }
      if (!existingEmail && mode !== "signup") {
        return res.status(404).json({
          error:
            "No account is linked to this Google profile yet. Choose Sign up and select an account type.",
        });
      }
      user =
        existingEmail ||
        new User({
          name: claims.name || claims.email.split("@")[0],
          email: claims.email.toLowerCase(),
          role,
          company: role === "employer" ? company.trim() : undefined,
        });
      user.googleId = claims.sub;
      await user.save();
    }
    res.json({ user: publicUser(user), token: issueToken(user) });
  } catch (error) {
    if (error.code === 11000)
      return res.status(409).json({
        error:
          "An account already uses this email. Sign in with that account first.",
      });
    res.status(401).json({
      error: "Google sign-in could not be verified. Please try again.",
    });
  }
});

router.post("/forgot-password", requireDatabase, async (req, res) => {
  const email = (req.body.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ error: "Enter a valid email address." });
  if (!canSendMail())
    return res.status(503).json({
      error:
        "Password reset email is not configured yet. Add the SMTP settings and restart the API.",
    });

  const message =
    "If an account with that email exists, a password reset link has been sent.";
  try {
    const user = await User.findOne({ email });
    if (user) {
      const token = randomBytes(32).toString("hex");
      user.passwordResetTokenHash = createHash("sha256")
        .update(token)
        .digest("hex");
      user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();
      const appUrl = (
        process.env.APP_URL ||
        process.env.CLIENT_URL ||
        "http://localhost:5173"
      ).replace(/\/$/, "");
      try {
        await sendPasswordReset(
          user,
          `${appUrl}/?reset=${encodeURIComponent(token)}`,
        );
      } catch (error) {
        user.passwordResetTokenHash = undefined;
        user.passwordResetExpiresAt = undefined;
        await user.save();
        console.error("Password reset email could not be sent:", error.message);
      }
    }
    res.json({ message });
  } catch (error) {
    console.error("Password reset request failed:", error.message);
    res.json({ message });
  }
});

router.post("/reset-password", requireDatabase, async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password || password.length < 8)
    return res.status(400).json({
      error:
        "Use a valid reset link and a password with at least 8 characters.",
    });
  try {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { $gt: new Date() },
    }).select("+passwordResetTokenHash +passwordResetExpiresAt");
    if (!user)
      return res.status(400).json({
        error: "This reset link is invalid or expired. Request a new one.",
      });
    user.passwordHash = await hashPassword(password);
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpiresAt = undefined;
    await user.save();
    res.json({
      message: "Your password has been updated. You can now sign in.",
    });
  } catch (error) {
    res.status(400).json({
      error: "Could not reset your password. Please request a new link.",
    });
  }
});

router.patch(
  "/:id/password",
  requireAuth(),
  requireDatabase,
  async (req, res) => {
    if (req.auth.sub !== req.params.id)
      return res
        .status(403)
        .json({ error: "You can only change your own password." });
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return res.status(400).json({
        error:
          "Enter your current password and a new password with at least 8 characters.",
      });
    }
    try {
      const user = await User.findById(req.params.id).select("+passwordHash");
      if (!user) return res.status(404).json({ error: "User not found." });
      if (!user.passwordHash)
        return res.status(400).json({
          error:
            "This account uses Google sign-in. Use Forgot password to set a password.",
        });
      if (!(await verifyPassword(currentPassword, user.passwordHash))) {
        return res
          .status(400)
          .json({ error: "Your current password is incorrect." });
      }
      user.passwordHash = await hashPassword(newPassword);
      await user.save();
      res.json({ message: "Your password has been changed." });
    } catch (error) {
      res
        .status(400)
        .json({ error: error.message || "Could not change your password." });
    }
  },
);

router.patch("/:id/role", requireAuth(), requireDatabase, async (req, res) => {
  if (req.auth.sub !== req.params.id)
    return res
      .status(403)
      .json({ error: "You can only change your own account type." });
  const { role, company } = req.body;
  if (!["candidate", "employer"].includes(role))
    return res.status(400).json({ error: "Choose employee or employer." });
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found." });
    if (role === "employer" && company?.trim()) user.company = company.trim();
    user.role = role;
    await user.save();
    res.json({ user: publicUser(user), token: issueToken(user) });
  } catch (error) {
    res
      .status(400)
      .json({ error: error.message || "Could not change account type." });
  }
});

router.get("/:id", requireAuth(), async (req, res) => {
  if (req.auth.sub !== req.params.id)
    return res
      .status(403)
      .json({ error: "You can only view your own profile" });
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.patch("/:id", requireAuth(), async (req, res) => {
  if (req.auth.sub !== req.params.id)
    return res
      .status(403)
      .json({ error: "You can only update your own profile" });
  try {
    const { name, company, headline, location, skills, education, resume } =
      req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, company, headline, location, skills, education, resume },
      { new: true, runValidators: true },
    );
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
