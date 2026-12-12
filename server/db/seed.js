import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { appConfig, isDatabaseEnabled } from "../config.js";
import { closePool } from "./pool.js";
import { migrate } from "./migrate.js";
import {
  ensureDefaultCommunity,
  getLatestPublishedCatalog,
  publishCommunityVersion,
  replaceDraftSongs,
} from "./community-store.js";

async function readSongsFile(root) {
  const filePath = path.join(root, "data", "songs.json");
  const raw = await readFile(filePath, "utf8");
  const data = JSON.parse(raw);
  if (!Array.isArray(data)) throw new Error("songs.json inválido");
  return data;
}

export async function seedFromFiles() {
  await migrate();
  const { root } = appConfig();
  await ensureDefaultCommunity();
  const existing = await getLatestPublishedCatalog("padrao");
  if (existing) {
    return { skipped: true, version: existing.version, songCount: existing.songs.length };
  }
  const songs = await readSongsFile(root);
  await replaceDraftSongs("padrao", songs);
  const published = await publishCommunityVersion("padrao", {
    nota: "Versão inicial importada de data/songs.json",
    incluiAudio: true,
  });
  return { skipped: false, ...published };
}

async function main() {
  if (!isDatabaseEnabled()) {
    console.error("Defina DATABASE_URL para rodar o seed.");
    process.exit(1);
  }
  const result = await seedFromFiles();
  if (result.skipped) {
    console.log(`Seed ignorado: já existe a versão ${result.version} (${result.songCount} músicas).`);
  } else {
    console.log(`Publicada versão ${result.version} com ${result.songCount} músicas.`);
  }
  await closePool();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}