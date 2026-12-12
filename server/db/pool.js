import pg from "pg";
import { appConfig } from "../config.js";

const { Pool } = pg;

let pool;

export function getPool() {
  const { databaseUrl } = appConfig();
  if (!databaseUrl) return null;
  if (!pool) {
    pool = new Pool({ connectionString: databaseUrl });
  }
  return pool;
}

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}