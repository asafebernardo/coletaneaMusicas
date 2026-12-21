import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const serverDir = path.dirname(fileURLToPath(import.meta.url));
const themesPath = path.resolve(serverDir, "../data/song-themes.json");

const THEME_ID_KEYS = new Set(["id", "name", "songIds", "description", "color"]);

function isValidSongId(id) {
  const numericId = Number(id);
  return Number.isSafeInteger(numericId) && numericId > 0;
}

export function validateSongThemes(themes) {
  if (!Array.isArray(themes)) {
    throw new Error("theme_storage_invalid");
  }

  const normalized = themes.map((theme) => {
    if (
      !theme ||
      typeof theme.id !== "string" ||
      typeof theme.name !== "string" ||
      !Array.isArray(theme.songIds)
    ) {
      throw new Error("theme_storage_invalid");
    }
    const cleanName = theme.name.trim();
    if (!cleanName) throw new Error("theme_name_required");
    if (cleanName.length > 80) throw new Error("theme_name_too_long");
    const description =
      typeof theme.description === "string" ? theme.description.trim() : "";
    if (description.length > 300) throw new Error("theme_description_too_long");
    const songIds = theme.songIds.map(Number);
    if (!songIds.every(isValidSongId)) {
      throw new Error("theme_song_id_invalid");
    }
    const uniqueSongIds = [...new Set(songIds)];
    const color =
      typeof theme.color === "string" ? theme.color.trim() : null;
    return {
      id: theme.id.trim(),
      name: cleanName,
      description,
      color,
      songIds: uniqueSongIds,
    };
  });

  const names = new Set();
  const ids = new Set();
  for (const theme of normalized) {
    const lowerName = theme.name.toLocaleLowerCase("pt-BR");
    if (names.has(lowerName)) {
      throw new Error("theme_name_duplicate");
    }
    names.add(lowerName);
    if (ids.has(theme.id)) {
      throw new Error("theme_storage_invalid");
    }
    ids.add(theme.id);
  }
  return normalized;
}

export async function readSongThemesData() {
  try {
    const stored = await readFile(themesPath, "utf8");
    return validateSongThemes(JSON.parse(stored));
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

export async function writeSongThemesData(themes) {
  const normalized = validateSongThemes(themes);
  await mkdir(path.dirname(themesPath), { recursive: true });
  const tempPath = `${themesPath}.tmp`;
  await writeFile(
    tempPath,
    `${JSON.stringify(normalized, null, 2)}\n`,
    "utf8",
  );
  await rename(tempPath, themesPath);
  return normalized;
}
