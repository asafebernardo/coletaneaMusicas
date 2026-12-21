import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { normalizeThemeColor } from "../src/lib/themeAppearance.js";

const input = process.argv[2];
if (!input) {
  console.error("Informe o caminho de um JSON com os temas.");
  process.exit(1);
}

const source = JSON.parse(await readFile(path.resolve(input), "utf8"));
if (!Array.isArray(source)) {
  console.error("O arquivo precisa conter uma lista de temas.");
  process.exit(1);
}

const themes = source.map((theme) => {
  if (!theme || typeof theme.id !== "string" || typeof theme.name !== "string") {
    throw new Error("Tema inválido.");
  }
  const songIds = Array.isArray(theme.songIds) ? theme.songIds.map(Number) : [];
  if (!songIds.every((id) => Number.isSafeInteger(id) && id > 0)) {
    throw new Error(`Música inválida no tema ${theme.name}.`);
  }
  return {
    id: theme.id,
    name: theme.name.trim(),
    description: typeof theme.description === "string" ? theme.description.trim() : "",
    color: normalizeThemeColor(theme.color),
    songIds: [...new Set(songIds)],
  };
});

await mkdir(path.resolve("data"), { recursive: true });
await writeFile(path.resolve("data", "song-themes.json"), `${JSON.stringify(themes, null, 2)}\n`, "utf8");
console.log(`Temas publicados em data/song-themes.json: ${themes.length}.`);
