export function getAllowedClientOrigins() {
  const configuredOrigins = (
    process.env.CLIENT_URLS ||
    process.env.CLIENT_URL ||
    ""
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  const localOrigins =
    process.env.NODE_ENV === "production"
      ? []
      : ["http://localhost:5173", "http://localhost:5174"];

  return new Set([...configuredOrigins, ...localOrigins]);
}
