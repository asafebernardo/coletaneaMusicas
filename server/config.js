import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const DEFAULT_COMMUNITY_ID = "padrao";
export const DEFAULT_COMMUNITY_CODE = "LOUVOR";

export function appConfig() {
  return {
    root,
    port: Number(process.env.PORT || 3002),
    isProduction: process.env.NODE_ENV === "production",
    databaseUrl: String(process.env.DATABASE_URL || "").trim(),
    adminToken: String(process.env.ADMIN_TOKEN || "").trim(),
    distDir: path.join(root, "dist"),
    dataDir: path.join(root, "data"),
  };
}

export function isDatabaseEnabled(config = appConfig()) {
  return Boolean(config.databaseUrl);
}