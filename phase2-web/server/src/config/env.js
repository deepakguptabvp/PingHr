import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "../..");

export const ENV = {
  PORT: Number(process.env.PORT) || 4000,
  DATA_DIR: path.join(ROOT_DIR, "data"),
  DB_PATH: path.join(ROOT_DIR, "data", "db.json"),
  UPLOADS_DIR: path.join(ROOT_DIR, "uploads"),
  SMTP_SERVICE: process.env.SMTP_SERVICE || "gmail",
  SMTP_USER: process.env.SMTP_USER || "",
  SMTP_PASS: process.env.SMTP_PASS || "",
};

export function isSmtpConfigured() {
  return Boolean(ENV.SMTP_USER && ENV.SMTP_PASS);
}
