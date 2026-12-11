import { useCallback, useEffect, useState } from "react";
import { COMMUNITY_EVENT, communityStorageKey } from "./communities.js";
import { canManageSongs } from "@/lib/songs.js";

const STANDARD_THEMES_KEY = "coletanea-standard-themes";
const STANDARD_THEMES_EVENT = "coletanea-standard-themes-changed";

function isValidSongId(id) {
  const numericId = Number(id);
  return Number.isSafeInteger(numericId) && numericId > 0;
}

function createThemeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function requireAdmin() {
  if (!canManageSongs()) throw new Error("standard_theme_admin_required");
}

export function readStandardThemes() {
  try {
    const stored = localStorage.getItem(communityStorageKey(STANDARD_THEMES_KEY));
    if (stored == null) return [];
    const parsed = JSON.parse(stored);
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
        songIds: [...new Set(songIds)],
      };
    });
  } catch (error) {
    if (error?.message === "theme_storage_invalid") throw error;
    throw new Error("theme_storage_read");
  }
}

function updateStandardThemes(update) {
  requireAdmin();
  const current = readStandardThemes();
  const next = update(current);
  if (next === current) return current;

  try {
    localStorage.setItem(communityStorageKey(STANDARD_THEMES_KEY), JSON.stringify(next));
  } catch {
    throw new Error("theme_storage_write");
  }
  window.dispatchEvent(new Event(STANDARD_THEMES_EVENT));
  return next;
}

export function createStandardTheme(name) {
  requireAdmin();
  const cleanName = String(name ?? "").trim();
  if (!cleanName) throw new Error("theme_name_required");
  if (cleanName.length > 80) throw new Error("theme_name_too_long");

  return updateStandardThemes((themes) => {
    const normalizedName = cleanName.toLocaleLowerCase("pt-BR");
    if (themes.some((theme) => theme.name.toLocaleLowerCase("pt-BR") === normalizedName)) {
      throw new Error("theme_name_duplicate");
    }
    return [...themes, { id: createThemeId(), name: cleanName, songIds: [] }];
  });
}

export function renameStandardTheme(themeId, name) {
  requireAdmin();
  const cleanName = String(name ?? "").trim();
  if (!cleanName) throw new Error("theme_name_required");
  if (cleanName.length > 80) throw new Error("theme_name_too_long");

  return updateStandardThemes((themes) => {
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

export function deleteStandardTheme(themeId) {
  requireAdmin();
  return updateStandardThemes((themes) => {
    if (!themes.some((item) => item.id === themeId)) throw new Error("theme_not_found");
    return themes.filter((item) => item.id !== themeId);
  });
}

export function addSongToStandardTheme(themeId, songId) {
  requireAdmin();
  const numericSongId = Number(songId);
  if (!isValidSongId(numericSongId)) throw new Error("theme_song_id_invalid");

  return updateStandardThemes((themes) => {
    const theme = themes.find((item) => item.id === themeId);
    if (!theme) throw new Error("theme_not_found");
    if (theme.songIds.includes(numericSongId)) return themes;
    return themes.map((item) =>
      item.id === themeId ? { ...item, songIds: [...item.songIds, numericSongId] } : item,
    );
  });
}

export function removeSongFromStandardTheme(themeId, songId) {
  requireAdmin();
  const numericSongId = Number(songId);
  if (!isValidSongId(numericSongId)) throw new Error("theme_song_id_invalid");

  return updateStandardThemes((themes) => {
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

export function standardThemeErrorMessage(error) {
  switch (error?.message) {
    case "standard_theme_admin_required":
      return "Apenas o administrador pode criar ou editar temas padrão.";
    case "theme_name_required":
      return "Informe o nome do tema.";
    case "theme_name_too_long":
      return "O nome do tema deve ter até 80 caracteres.";
    case "theme_name_duplicate":
      return "Já existe um tema com esse nome.";
    case "theme_not_found":
      return "Este tema não foi encontrado.";
    case "theme_song_id_invalid":
      return "Não foi possível identificar esta música.";
    case "theme_storage_invalid":
    case "theme_storage_read":
      return "Não foi possível carregar os temas padrão deste dispositivo.";
    case "theme_storage_write":
      return "Não foi possível salvar as alterações dos temas padrão neste dispositivo.";
    default:
      return "Não foi possível atualizar os temas padrão.";
  }
}

export function useStandardThemes() {
  const [themes, setThemes] = useState([]);
  const [error, setError] = useState("");
  const [isReady, setIsReady] = useState(false);
  const canManage = canManageSongs();

  const refresh = useCallback(() => {
    try {
      setThemes(readStandardThemes());
      setError("");
    } catch (loadError) {
      setThemes([]);
      setError(standardThemeErrorMessage(loadError));
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener(STANDARD_THEMES_EVENT, refresh);
    window.addEventListener(COMMUNITY_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(STANDARD_THEMES_EVENT, refresh);
      window.removeEventListener(COMMUNITY_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [refresh]);

  const runUpdate = useCallback((update) => {
    try {
      setThemes(update());
      setError("");
      return true;
    } catch (updateError) {
      setError(standardThemeErrorMessage(updateError));
      return false;
    }
  }, []);

  const createTheme = useCallback(
    (name) => runUpdate(() => createStandardTheme(name)),
    [runUpdate],
  );
  const renameTheme = useCallback(
    (themeId, name) => runUpdate(() => renameStandardTheme(themeId, name)),
    [runUpdate],
  );
  const deleteTheme = useCallback(
    (themeId) => runUpdate(() => deleteStandardTheme(themeId)),
    [runUpdate],
  );
  const addSong = useCallback(
    (themeId, songId) => runUpdate(() => addSongToStandardTheme(themeId, songId)),
    [runUpdate],
  );
  const removeSong = useCallback(
    (themeId, songId) => runUpdate(() => removeSongFromStandardTheme(themeId, songId)),
    [runUpdate],
  );

  return {
    themes,
    error,
    isReady,
    canManage,
    createTheme,
    renameTheme,
    deleteTheme,
    addSong,
    removeSong,
  };
}