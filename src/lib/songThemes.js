import { useCallback, useEffect, useSyncExternalStore, useState } from "react";
import { canManageSongs } from "./songs.js";
import { createCatalogStore } from "./catalogStore.js";
import { normalizeThemeColor } from "./themeAppearance.js";

export const SONG_THEMES_KEY = "coletanea-song-themes";
const STANDARD_THEMES_KEY = "coletanea-standard-themes";
const SONG_THEMES_EVENT = "coletanea-song-themes-changed";
const basePrefix = (import.meta.env?.BASE_URL || "/").replace(/\/$/, "");

export function canManageSongThemes() {
  return canManageSongs();
}

function isValidSongId(id) {
  const numericId = Number(id);
  return Number.isSafeInteger(numericId) && numericId > 0;
}

function createThemeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function normalizeSongThemes(parsed) {
  if (!Array.isArray(parsed)) throw new Error("theme_storage_invalid");
  return parsed.map((theme) => {
    if (
      !theme ||
      typeof theme.id !== "string" ||
      typeof theme.name !== "string" ||
      !Array.isArray(theme.songIds)
    ) {
      throw new Error("theme_storage_invalid");
    }
    const songIds = theme.songIds.map(Number);
    if (!songIds.every(isValidSongId)) throw new Error("theme_storage_invalid");
    return {
      id: theme.id,
      name: theme.name,
      description: typeof theme.description === "string" ? theme.description : "",
      color: normalizeThemeColor(theme.color),
      songIds: [...new Set(songIds)],
    };
  });
}

function readLegacyStandardThemes() {
  try {
    const stored = localStorage.getItem(STANDARD_THEMES_KEY);
    if (stored == null) return null;
    return normalizeSongThemes(JSON.parse(stored));
  } catch {
    return null;
  }
}

function persistSongThemes(themes) {
  try {
    localStorage.setItem(SONG_THEMES_KEY, JSON.stringify(themes));
  } catch {}
}

function mergeThemes(current, legacy) {
  const byId = new Map();
  const result = [];
  for (const theme of current) {
    byId.set(theme.id, theme);
    result.push(theme);
  }
  const byName = new Map(result.map((theme) => [theme.name.toLocaleLowerCase("pt-BR"), theme]));
  let changed = false;
  for (const theme of legacy) {
    const existingById = byId.get(theme.id);
    if (existingById) {
      const songIds = [...new Set([...existingById.songIds, ...theme.songIds])];
      if (songIds.length !== existingById.songIds.length) {
        existingById.songIds = songIds;
        changed = true;
      }
      continue;
    }
    const existingByName = byName.get(theme.name.toLocaleLowerCase("pt-BR"));
    if (existingByName) {
      const songIds = [...new Set([...existingByName.songIds, ...theme.songIds])];
      if (songIds.length !== existingByName.songIds.length) {
        existingByName.songIds = songIds;
        changed = true;
      }
      continue;
    }
    byId.set(theme.id, theme);
    byName.set(theme.name.toLocaleLowerCase("pt-BR"), theme);
    result.push(theme);
    changed = true;
  }
  if (!changed) return current;
  return result;
}

export function readSongThemes() {
  try {
    const stored = localStorage.getItem(SONG_THEMES_KEY);
    const current = stored == null ? [] : normalizeSongThemes(JSON.parse(stored));
    const legacy = readLegacyStandardThemes();
    if (!legacy) return current;
    const merged = mergeThemes(current, legacy);
    if (merged !== current) {
      persistSongThemes(merged);
      try {
        localStorage.removeItem(STANDARD_THEMES_KEY);
      } catch {}
    }
    return merged;
  } catch (error) {
    if (error?.message === "theme_storage_invalid") throw error;
    throw new Error("theme_storage_read");
  }
}

const publishedThemesStore = createCatalogStore({
  loadCached: async () => {
    if (typeof window === "undefined" || !("caches" in window)) return null;
    const url = new URL(`${basePrefix}/data/song-themes.json`, window.location.origin).href;
    const response = await caches.match(url, { ignoreVary: true });
    if (!response) return null;
    return normalizeSongThemes(await response.json());
  },
  loadFresh: async () => {
    const response = await fetch(`${basePrefix}/data/song-themes.json`, { cache: "no-cache" });
    if (response.status === 404) return [];
    if (!response.ok) throw new Error("theme_storage_read");
    return normalizeSongThemes(await response.json());
  },
  normalize: normalizeSongThemes,
  messageForError: songThemeErrorMessage,
});

export function initSongThemes() {
  if (typeof window === "undefined") return;
  publishedThemesStore.ensureLoaded();
  window.addEventListener("online", publishedThemesStore.refresh);
}

function requireThemeManager() {
  if (!canManageSongThemes()) throw new Error("theme_admin_required");
}

function updateSongThemes(update) {
  requireThemeManager();
  const current = readSongThemes();
  const next = update(current);
  if (next === current) return current;

  try {
    localStorage.setItem(SONG_THEMES_KEY, JSON.stringify(next));
  } catch {
    throw new Error("theme_storage_write");
  }
  window.dispatchEvent(new Event(SONG_THEMES_EVENT));
  return next;
}

function cleanThemeDescription(description) {
  const clean = String(description ?? "").trim();
  if (clean.length > 300) throw new Error("theme_description_too_long");
  return clean;
}

export function createSongTheme(name, description = "", color = null) {
  requireThemeManager();
  const cleanName = String(name ?? "").trim();
  if (!cleanName) throw new Error("theme_name_required");
  if (cleanName.length > 80) throw new Error("theme_name_too_long");
  const cleanDescription = cleanThemeDescription(description);

  return updateSongThemes((themes) => {
    const normalizedName = cleanName.toLocaleLowerCase("pt-BR");
    if (themes.some((theme) => theme.name.toLocaleLowerCase("pt-BR") === normalizedName)) {
      throw new Error("theme_name_duplicate");
    }
    return [
      ...themes,
      {
        id: createThemeId(),
        name: cleanName,
        description: cleanDescription,
        color: normalizeThemeColor(color),
        songIds: [],
      },
    ];
  });
}

export function renameSongTheme(themeId, name) {
  requireThemeManager();
  const cleanName = String(name ?? "").trim();
  if (!cleanName) throw new Error("theme_name_required");
  if (cleanName.length > 80) throw new Error("theme_name_too_long");

  return updateSongThemes((themes) => {
    const theme = themes.find((item) => item.id === themeId);
    if (!theme) throw new Error("theme_not_found");
    const normalizedName = cleanName.toLocaleLowerCase("pt-BR");
    if (
      themes.some(
        (item) =>
          item.id !== themeId && item.name.toLocaleLowerCase("pt-BR") === normalizedName,
      )
    ) {
      throw new Error("theme_name_duplicate");
    }
    if (theme.name === cleanName) return themes;
    return themes.map((item) =>
      item.id === themeId ? { ...item, name: cleanName } : item,
    );
  });
}

export function updateSongTheme(themeId, name, description = "", color = null) {
  requireThemeManager();
  const cleanName = String(name ?? "").trim();
  if (!cleanName) throw new Error("theme_name_required");
  if (cleanName.length > 80) throw new Error("theme_name_too_long");
  const cleanDescription = cleanThemeDescription(description);
  const cleanColor = normalizeThemeColor(color);

  return updateSongThemes((themes) => {
    const theme = themes.find((item) => item.id === themeId);
    if (!theme) throw new Error("theme_not_found");
    const normalizedName = cleanName.toLocaleLowerCase("pt-BR");
    if (
      themes.some(
        (item) =>
          item.id !== themeId && item.name.toLocaleLowerCase("pt-BR") === normalizedName,
      )
    ) {
      throw new Error("theme_name_duplicate");
    }
    if (
      theme.name === cleanName &&
      theme.description === cleanDescription &&
      theme.color === cleanColor
    ) {
      return themes;
    }
    return themes.map((item) =>
      item.id === themeId
        ? { ...item, name: cleanName, description: cleanDescription, color: cleanColor }
        : item,
    );
  });
}

export function deleteSongTheme(themeId) {
  requireThemeManager();
  return updateSongThemes((themes) => {
    if (!themes.some((item) => item.id === themeId)) throw new Error("theme_not_found");
    return themes.filter((item) => item.id !== themeId);
  });
}

export function addSongToTheme(themeId, songId) {
  requireThemeManager();
  const numericSongId = Number(songId);
  if (!isValidSongId(numericSongId)) throw new Error("theme_song_id_invalid");

  return updateSongThemes((themes) => {
    const theme = themes.find((item) => item.id === themeId);
    if (!theme) throw new Error("theme_not_found");
    if (theme.songIds.includes(numericSongId)) return themes;
    return themes.map((item) =>
      item.id === themeId ? { ...item, songIds: [...item.songIds, numericSongId] } : item,
    );
  });
}

export function setSongThemes(songId, themeIds) {
  requireThemeManager();
  const numericSongId = Number(songId);
  if (!isValidSongId(numericSongId)) throw new Error("theme_song_id_invalid");
  const selectedIds = new Set(Array.isArray(themeIds) ? themeIds : []);

  return updateSongThemes((themes) => {
    let changed = false;
    const next = themes.map((theme) => {
      const hasSong = theme.songIds.includes(numericSongId);
      const shouldHaveSong = selectedIds.has(theme.id);
      if (hasSong === shouldHaveSong) return theme;
      changed = true;
      return {
        ...theme,
        songIds: shouldHaveSong
          ? [...theme.songIds, numericSongId]
          : theme.songIds.filter((id) => id !== numericSongId),
      };
    });
    return changed ? next : themes;
  });
}

export function songThemesFor(songId, themes) {
  const numericSongId = Number(songId);
  if (!isValidSongId(numericSongId)) return [];
  return (Array.isArray(themes) ? themes : []).filter((theme) =>
    theme.songIds.includes(numericSongId),
  );
}

export function removeSongFromTheme(themeId, songId) {
  requireThemeManager();
  const numericSongId = Number(songId);
  if (!isValidSongId(numericSongId)) throw new Error("theme_song_id_invalid");

  return updateSongThemes((themes) => {
    const theme = themes.find((item) => item.id === themeId);
    if (!theme) throw new Error("theme_not_found");
    if (!theme.songIds.includes(numericSongId)) return themes;
    return themes.map((item) =>
      item.id === themeId
        ? { ...item, songIds: item.songIds.filter((id) => id !== numericSongId) }
        : item,
    );
  });
}

export function songThemeErrorMessage(error) {
  switch (error?.message) {
    case "theme_admin_required":
      return "Apenas o administrador em localhost pode alterar os temas.";
    case "theme_name_required":
      return "Informe o nome do tema.";
    case "theme_name_too_long":
      return "O nome do tema deve ter até 80 caracteres.";
    case "theme_description_too_long":
      return "A descrição do tema deve ter até 300 caracteres.";
    case "theme_name_duplicate":
      return "Já existe um tema com esse nome.";
    case "theme_not_found":
      return "Este tema não foi encontrado.";
    case "theme_song_id_invalid":
      return "Não foi possível identificar esta música.";
    case "theme_storage_invalid":
    case "theme_storage_read":
      return "Não foi possível carregar os temas salvos neste dispositivo.";
    case "theme_storage_write":
      return "Não foi possível salvar as alterações dos temas neste dispositivo.";
    default:
      return "Não foi possível atualizar os temas.";
  }
}

export function getPublishedSongThemes() {
  const snapshot = publishedThemesStore.getSnapshot();
  return snapshot.status === "ready" ? snapshot.songs : [];
}

export function readPublishedSongThemes() {
  return publishedThemesStore.ensureLoaded().then(() => getPublishedSongThemes());
}

export async function publishSongThemes(themes) {
  const response = await fetch(`${basePrefix}/api/themes`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(themes),
  });
  if (!response.ok) {
    if (response.status === 404) throw new Error("theme_publish_unavailable");
    throw new Error("theme_publish_failed");
  }
  const data = await response.json().catch(() => null);
  if (!Array.isArray(data)) throw new Error("theme_publish_failed");
  return data;
}

export function refreshPublishedSongThemes() {
  return publishedThemesStore.refresh();
}

export function useSongThemes() {
  const canManage = canManageSongThemes();
  const published = useSyncExternalStore(
    publishedThemesStore.subscribe,
    publishedThemesStore.getSnapshot,
    publishedThemesStore.getSnapshot,
  );
  const [localThemes, setLocalThemes] = useState([]);
  const [localError, setLocalError] = useState("");
  const [localReady, setLocalReady] = useState(false);

  useEffect(() => {
    if (!canManage) publishedThemesStore.ensureLoaded();
  }, [canManage]);

  useEffect(() => {
    if (canManage) return undefined;
    const refreshPublished = () => publishedThemesStore.refresh();
    window.addEventListener("visibilitychange", refreshPublished);
    window.addEventListener("online", refreshPublished);
    return () => {
      window.removeEventListener("visibilitychange", refreshPublished);
      window.removeEventListener("online", refreshPublished);
    };
  }, [canManage]);

  const refresh = useCallback(() => {
    if (!canManage) return;
    try {
      const local = readSongThemes();
      setLocalThemes(local.length ? local : published.songs);
      setLocalError("");
    } catch (loadError) {
      setLocalThemes(published.songs);
      setLocalError(songThemeErrorMessage(loadError));
    } finally {
      setLocalReady(true);
    }
  }, [canManage, published.songs]);

  useEffect(() => {
    if (!canManage) return undefined;
    refresh();
    window.addEventListener(SONG_THEMES_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(SONG_THEMES_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [canManage, refresh, published.status]);

  const themes = canManage ? localThemes : published.songs;
  const error = canManage ? localError : published.status === "error" ? published.error : "";
  const isReady = canManage ? localReady : published.status !== "loading";

  const runUpdate = useCallback((update) => {
    if (!canManage) {
      setLocalError("Apenas o administrador em localhost pode alterar os temas.");
      return false;
    }
    try {
      setLocalThemes(update());
      setLocalError("");
      return true;
    } catch (updateError) {
      setLocalError(songThemeErrorMessage(updateError));
      return false;
    }
  }, [canManage]);

  const createTheme = useCallback(
    (name, description, color) => runUpdate(() => createSongTheme(name, description, color)),
    [runUpdate],
  );
  const renameTheme = useCallback(
    (themeId, name) => runUpdate(() => renameSongTheme(themeId, name)),
    [runUpdate],
  );
  const updateTheme = useCallback(
    (themeId, name, description, color) => runUpdate(() => updateSongTheme(themeId, name, description, color)),
    [runUpdate],
  );
  const deleteTheme = useCallback(
    (themeId) => runUpdate(() => deleteSongTheme(themeId)),
    [runUpdate],
  );
  const addSong = useCallback(
    (themeId, songId) => runUpdate(() => addSongToTheme(themeId, songId)),
    [runUpdate],
  );
  const removeSong = useCallback(
    (themeId, songId) => runUpdate(() => removeSongFromTheme(themeId, songId)),
    [runUpdate],
  );
  const setThemesForSong = useCallback(
    (songId, themeIds) => runUpdate(() => setSongThemes(songId, themeIds)),
    [runUpdate],
  );

  return {
    themes,
    error,
    isReady,
    canManage,
    createTheme,
    renameTheme,
    updateTheme,
    deleteTheme,
    addSong,
    removeSong,
    setThemesForSong,
  };
}
