import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { appConfig, isDatabaseEnabled } from "../config.js";
import { getPool, closePool } from "./pool.js";

const schemaPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "schema.sql");

export async function migrate() {
  if (!isDatabaseEnabled()) {
    throw new Error("DATABASE_URL não definido.");
  }
  const pool = getPool();
  const schema = await readFile(schemaPath, "utf8");
  await pool.query(schema);
}

async function main() {
  if (!isDatabaseEnabled(appConfig())) {
    console.error("Defina DATABASE_URL para rodar as migrações.");
    process.exit(1);
  }
  await migrate();
  console.log("Migrações aplicadas.");
  await closePool();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}