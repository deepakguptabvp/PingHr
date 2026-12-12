import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "../..");

export const ENV = {
  PORT: Number(process.env.PORT) || 4000,
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
  DATA_DIR: path.join(ROOT_DIR, "data"),
  DB_PATH: path.join(ROOT_DIR, "data", "db.json"),
  UPLOADS_DIR: path.join(ROOT_DIR, "uploads"),
  JWT_SECRET: process.env.JWT_SECRET || "pinghr-dev-secret-change-in-prod",
  SESSION_COOKIE_NAME: "pinghr_session",
  SESSION_MAX_AGE_MS: 30 * 24 * 60 * 60 * 1000, // 30 days
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || "",
  GOOGLE_REDIRECT_URI:
    process.env.GOOGLE_REDIRECT_URI ||
    "http://localhost:4000/api/auth/google/callback",
};

export function isGoogleAuthConfigured() {
  return Boolean(ENV.GOOGLE_CLIENT_ID && ENV.GOOGLE_CLIENT_SECRET);
}
