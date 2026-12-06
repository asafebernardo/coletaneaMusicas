import { ACCENT_OPTIONS } from "./theme.js";
import { BETA_FEATURES_KEY, BETA_SELECTION_KEY, parseBetaSelection } from "./betaFeatures.js";
import { SHOW_VERSIONS_KEY } from "./versionsPreference.js";
import { SHOW_CREDITS_KEY } from "./creditsPreference.js";
import { isValidMenuSize, MENU_SIZE_KEY } from "./menuSize.js";

const FAVORITES_KEY = "coletanea-favorite-song-ids";
const LEGACY_BACKGROUND_KEY = "coletanea-background-playback";
const FLAG_VALUES = new Set(["0", "1"]);
const OPTIONAL_SETTINGS = new Set([BETA_FEATURES_KEY, BETA_SELECTION_KEY, SHOW_VERSIONS_KEY, SHOW_CREDITS_KEY, MENU_SIZE_KEY]);
function validBetaSelection(value) {
  try {
    parseBetaSelection(value);
    return true;
  } catch {
    return false;
  }
}
const SETTINGS = {
  "coletanea-theme": (value) => ["light", "dark"].includes(value),
  "coletanea-accent": (value) => ACCENT_OPTIONS.some((option) => option.id === value),
  "coletanea-contrast": (value) => FLAG_VALUES.has(value),
  "coletanea-reading": (value) => FLAG_VALUES.has(value),
  "coletanea-mono": (value) => FLAG_VALUES.has(value),
  [LEGACY_BACKGROUND_KEY]: (value) => ["on", "off"].includes(value),
  "coletanea-font-size": (value) => /^\d+$/.test(value) && Number(value) >= 16 && Number(value) <= 28,
  "coletanea-default-song-view": (value) => ["letra", "vozes", "cifra"].includes(value),
  "coletanea-cronologica": (value) => FLAG_VALUES.has(value),
  [BETA_FEATURES_KEY]: (value) => FLAG_VALUES.has(value),
  [BETA_SELECTION_KEY]: validBetaSelection,
  [SHOW_VERSIONS_KEY]: (value) => FLAG_VALUES.has(value),
  [SHOW_CREDITS_KEY]: (value) => FLAG_VALUES.has(value),
  [MENU_SIZE_KEY]: isValidMenuSize,
};

function validFavorites(value) {
  return Array.isArray(value) &&
    value.every((id) => Number.isSafeInteger(id) && id > 0);
}

export function validateSharedData(data) {
  if (!data || typeof data !== "object" || Array.isArray(data) ||
      data.format !== "coletanea-compartilhamento" || data.version !== 1 ||
      !validFavorites(data.favorites) || !data.settings ||
      typeof data.settings !== "object" || Array.isArray(data.settings)) {
    throw new Error("Arquivo de compartilhamento inválido ou de versão incompatível.");
  }
  const keys = Object.keys(data.settings);
  if (Object.keys(SETTINGS).some((key) => !OPTIONAL_SETTINGS.has(key) && !Object.hasOwn(data.settings, key)) ||
      keys.some((key) => !Object.hasOwn(SETTINGS, key) ||
        (data.settings[key] !== null &&
          (typeof data.settings[key] !== "string" || !SETTINGS[key](data.settings[key]))))) {
    throw new Error("O arquivo contém configurações inválidas ou incompatíveis.");
  }
  return {
    format: data.format,
    version: data.version,
    favorites: [...new Set(data.favorites)],
    settings: Object.fromEntries(keys.map((key) => [key, data.settings[key]])),
  };
}

export function createSharedData(storage) {
  const rawFavorites = storage.getItem(FAVORITES_KEY);
  let favorites;
  try {
    favorites = rawFavorites === null ? [] : JSON.parse(rawFavorites);
  } catch {
    throw new Error("Não foi possível ler os favoritos deste dispositivo.");
  }
  return validateSharedData({
    format: "coletanea-compartilhamento",
    version: 1,
    favorites,
    settings: Object.fromEntries(Object.keys(SETTINGS).map((key) => [
      key, key === LEGACY_BACKGROUND_KEY ? null : storage.getItem(key),
    ])),
  });
}

export function importSharedData(storage, data, { favoritesMode, importSettings }) {
  const validated = validateSharedData(data);
  if (!["merge", "replace", "skip"].includes(favoritesMode) || typeof importSettings !== "boolean" ||
      (favoritesMode === "skip" && !importSettings)) {
    throw new Error("Selecione ao menos uma opção para importar.");
  }
  const updates = new Map();
  if (favoritesMode !== "skip") {
    let favorites = validated.favorites;
    if (favoritesMode === "merge") {
      const current = storage.getItem(FAVORITES_KEY);
      let existing;
      try {
        existing = current === null ? [] : JSON.parse(current);
      } catch {
        throw new Error("Não foi possível ler os favoritos existentes.");
      }
      if (!validFavorites(existing)) throw new Error("Os favoritos existentes são inválidos.");
      favorites = [...new Set([...existing, ...favorites])];
    }
    updates.set(FAVORITES_KEY, JSON.stringify(favorites));
  }
  if (importSettings) {
    for (const [key, value] of Object.entries(validated.settings)) {
      if (key !== LEGACY_BACKGROUND_KEY) updates.set(key, value);
    }
    if (Object.hasOwn(validated.settings, BETA_FEATURES_KEY) &&
        !Object.hasOwn(validated.settings, BETA_SELECTION_KEY)) {
      updates.set(BETA_SELECTION_KEY, null);
    }
  }
  const previous = new Map([...updates.keys()].map((key) => [key, storage.getItem(key)]));
  try {
    for (const [key, value] of updates) {
      if (value === null) storage.removeItem(key);
      else storage.setItem(key, value);
    }
  } catch (error) {
    try {
      for (const [key, value] of previous) {
        if (value === null) storage.removeItem(key);
        else storage.setItem(key, value);
      }
    } catch (rollbackError) {
      console.error("Falha ao restaurar dados após erro de importação:", rollbackError);
      throw new Error("A importação falhou e não foi possível restaurar todos os dados anteriores.");
    }
    console.error("Falha ao importar dados:", error);
    throw new Error("Não foi possível salvar os dados. Os dados anteriores foram mantidos.");
  }
}
