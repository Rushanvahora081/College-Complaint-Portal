import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env") });

/** Trim and strip optional surrounding quotes from .env values (common copy-paste mistake). */
function envStr(key, fallback) {
  const raw = process.env[key];
  if (raw == null || String(raw).trim() === "") return fallback;
  return String(raw).trim().replace(/^["']|["']$/g, "");
}

export const PORT = Number(envStr("PORT", "5000")) || 5000;
export const JWT_SECRET = envStr("JWT_SECRET", "dev-secret-change-me");
export const ADMIN_REGISTER_SECRET = envStr(
  "ADMIN_REGISTER_SECRET",
  "admin-setup-secret-2024"
);
export const CLIENT_URL = envStr("CLIENT_URL", "http://localhost:5173");
