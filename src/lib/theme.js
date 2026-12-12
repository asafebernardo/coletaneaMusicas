import { useSyncExternalStore } from "react";
import { isPersonalRepertoireAppearanceScope } from "./appearanceScope.js";
import { COMMUNITY_EVENT } from "./communities.js";

export const THEME_KEY = "coletanea-theme";
export const ACCENT_KEY = "coletanea-accent";
export const CONTRAST_KEY = "coletanea-contrast";
export const READING_KEY = "coletanea-reading";
export const MONO_KEY = "coletanea-mono";
export const EPILEPSY_SAFE_KEY = "coletanea-epilepsy-safe";
export const PAPER_TONE_KEY = "coletanea-paper-tone";
export const UI_DENSITY_KEY = "coletanea-ui-density";
export const PROJECTION_PRESET_KEY = "coletanea-projection-preset";

export const PAPER_TONES = {
  default: "default",
  cream: "cream",
  white: "white",
  oled: "oled",
};

export const UI_DENSITIES = {
  comfortable: "comfortable",
  compact: "compact",
};

export const ACCENT_OPTIONS = [
  {
    id: "verde",
    label: "Verde",
    swatch: "#1e4d3a",
    darkSwatch: "#2e7a5a",
    pine: "30 77 58",
    pineDark: "22 57 43",
    darkPine: "46 122 90",
    darkPineDark: "32 92 68",
  },
  {
    id: "amarelo",
    label: "Amarelo",
    swatch: "#a16a12",
    darkSwatch: "#ca8a04",
    pine: "161 106 18",
    pineDark: "128 83 12",
    darkPine: "202 138 4",
    darkPineDark: "161 106 18",
  },
  {
    id: "azul",
    label: "Azul",
    swatch: "#2563eb",
    darkSwatch: "#2563eb",
    pine: "37 99 235",
    pineDark: "29 78 216",
    darkPine: "37 99 235",
    darkPineDark: "29 78 216",
  },
  {
    id: "laranja",
    label: "Laranja",
    swatch: "#b04a1c",
    darkSwatch: "#d6622c",
    pine: "176 74 28",
    pineDark: "138 56 19",
    darkPine: "214 98 44",
    darkPineDark: "176 74 28",
  },
  {
    id: "roxo",
    label: "Roxo",
    swatch: "#5e357e",
    darkSwatch: "#8b5cb8",
    pine: "94 53 126",
    pineDark: "71 38 97",
    darkPine: "139 92 184",
    darkPineDark: "110 68 150",
  },
  {
    id: "rosa",
    label: "Rosa",
    swatch: "#9c2f5d",
    darkSwatch: "#c64b80",
    pine: "156 47 93",
    pineDark: "120 34 71",
    darkPine: "198 75 128",
    darkPineDark: "163 54 101",
  },
  {
    id: "cinza",
    label: "Cinza",
    swatch: "#44505e",
    darkSwatch: "#70849c",
    pine: "68 80 94",
    pineDark: "50 60 72",
    darkPine: "112 132 156",
    darkPineDark: "88 106 128",
  },
  {
    id: "turquesa",
    label: "Turquesa",
    swatch: "#0f766e",
    darkSwatch: "#147d75",
    pine: "15 118 110",
    pineDark: "13 95 89",
    darkPine: "20 125 117",
    darkPineDark: "15 100 94",
  },
  {
    id: "vermelho",
    label: "Vermelho",
    swatch: "#b42318",
    darkSwatch: "#b4372f",
    pine: "180 35 24",
    pineDark: "143 28 20",
    darkPine: "180 55 47",
    darkPineDark: "146 40 34",
  },
  {
    id: "indigo",
    label: "Índigo",
    swatch: "#4338ca",
    darkSwatch: "#5b58d1",
    pine: "67 56 202",
    pineDark: "49 41 150",
    darkPine: "91 88 209",
    darkPineDark: "69 67 165",
  },
  {
    id: "marrom",
    label: "Marrom",
    swatch: "#79502b",
    darkSwatch: "#976432",
    pine: "121 80 43",
    pineDark: "93 60 32",
    darkPine: "151 100 50",
    darkPineDark: "117 74 37",
  },
  {
    id: "esmeralda",
    label: "Esmeralda",
    swatch: "#047857",
    darkSwatch: "#10a37a",
    pine: "4 120 87",
    pineDark: "6 95 70",
    darkPine: "16 163 122",
    darkPineDark: "5 125 92",
  },
  {
    id: "ciano",
    label: "Ciano",
    swatch: "#0e7490",
    darkSwatch: "#1a93b3",
    pine: "14 116 144",
    pineDark: "21 94 117",
    darkPine: "26 147 179",
    darkPineDark: "17 118 145",
  },
  {
    id: "vinho",
    label: "Vinho",
    swatch: "#7f1d3a",
    darkSwatch: "#a8304f",
    pine: "127 29 58",
    pineDark: "97 20 44",
    darkPine: "168 48 79",
    darkPineDark: "135 36 62",
  },
  {
    id: "magenta",
    label: "Magenta",
    swatch: "#a21caf",
    darkSwatch: "#c03dcc",
    pine: "162 28 175",
    pineDark: "126 22 137",
    darkPine: "192 61 204",
    darkPineDark: "155 40 166",
  },
  {
    id: "coral",
    label: "Coral",
    swatch: "#c2410c",
    darkSwatch: "#e2582a",
    pine: "194 65 12",
    pineDark: "154 52 18",
    darkPine: "226 88 42",
    darkPineDark: "190 68 25",
  },
  {
    id: "oliva",
    label: "Oliva",
    swatch: "#4d6b1f",
    darkSwatch: "#6b8f2c",
    pine: "77 107 31",
    pineDark: "59 82 24",
    darkPine: "107 143 44",
    darkPineDark: "83 112 33",
  },
  {
    id: "lavanda",
    label: "Lavanda",
    swatch: "#6d5bd0",
    darkSwatch: "#8878e0",
    pine: "109 91 208",
    pineDark: "84 69 168",
    darkPine: "136 120 224",
    darkPineDark: "108 92 190",
  },
  {
    id: "grafite",
    label: "Grafite",
    swatch: "#27272a",
    darkSwatch: "#52525b",
    pine: "39 39 42",
    pineDark: "24 24 27",
    darkPine: "82 82 91",
    darkPineDark: "63 63 70",
  },
];

const ACCENT_MAP = new Map(ACCENT_OPTIONS.map((item) => [item.id, item]));
const VALID_ACCENTS = new Set(ACCENT_OPTIONS.map((item) => item.id));

const THEME_COLOR = {
  light: "#f3efe6",
  dark: "#000000",
};

let current = "light";
let currentAccent = "azul";
let highContrast = false;
let readingMode = false;
let monochrome = false;
let epilepsySafeMode = false;
let paperTone = PAPER_TONES.default;
let uiDensity = UI_DENSITIES.comfortable;
let projectionPreset = false;
let followsSystemTheme = false;
let systemThemeMedia = null;
const listeners = new Set();

function readStoredTheme() {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "dark" || stored === "light") return stored;
  } catch {
    /* ignore */
  }
  return null;
}

function readSystemTheme() {
  return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light";
}

function handleSystemThemeChange(event) {
  if (!followsSystemTheme) return;
  current = event.matches ? "dark" : "light";
  applyCssVariables(current, currentAccent);
  listeners.forEach((listener) => listener());
}

function readStoredAccent() {
  try {
    const stored = localStorage.getItem(ACCENT_KEY);
    if (VALID_ACCENTS.has(stored)) return stored;
  } catch {
    /* ignore */
  }
  const datasetAccent = document.documentElement.dataset.accent;
  return VALID_ACCENTS.has(datasetAccent) ? datasetAccent : "azul";
}

function applyCssVariables(themeValue, accentValue) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = themeValue;
  root.dataset.accent = accentValue;
  const option = ACCENT_MAP.get(accentValue) || ACCENT_MAP.get("azul");
  const isDark = themeValue === "dark";
  root.style.setProperty("--pine", isDark ? option.darkPine : highContrast ? option.pineDark : option.pine);
  root.style.setProperty(
    "--pine-dark",
    isDark ? option.darkPineDark : highContrast ? darken(option.pineDark) : option.pineDark,
  );
  if (highContrast) root.dataset.contrast = "high";
  else delete root.dataset.contrast;
  if (readingMode) root.dataset.reading = "on";
  else delete root.dataset.reading;
  if (monochrome) root.dataset.mono = "on";
  else delete root.dataset.mono;
  if (epilepsySafeMode) root.dataset.epilepsySafe = "on";
  else delete root.dataset.epilepsySafe;

  const personalRepertoire = isPersonalRepertoireAppearanceScope();
  const effectivePaper = personalRepertoire ? paperTone : PAPER_TONES.default;
  const effectiveDensity = personalRepertoire ? uiDensity : UI_DENSITIES.comfortable;
  const effectiveProjection = personalRepertoire && projectionPreset;

  if (effectivePaper && effectivePaper !== PAPER_TONES.default) root.dataset.paperTone = effectivePaper;
  else delete root.dataset.paperTone;
  if (effectiveDensity === UI_DENSITIES.compact) root.dataset.uiDensity = "compact";
  else delete root.dataset.uiDensity;
  if (effectiveProjection) root.dataset.projectionPreset = "on";
  else delete root.dataset.projectionPreset;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", THEME_COLOR[themeValue] || THEME_COLOR.light);
}

function darken(rgb) {
  return rgb
    .split(" ")
    .map((value) => Math.round(Number(value) * 0.75))
    .join(" ");
}

function readStoredFlag(key) {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function writeFlag(key, value) {
  try {
    localStorage.setItem(key, value ? "1" : "0");
  } catch {
    /* ignore */
  }
}

export function getHighContrast() {
  return highContrast;
}

export function getReadingMode() {
  return readingMode;
}

export function setHighContrast(next) {
  highContrast = Boolean(next);
  writeFlag(CONTRAST_KEY, highContrast);
  applyCssVariables(current, currentAccent);
  listeners.forEach((listener) => listener());
}

export function setReadingMode(next) {
  readingMode = Boolean(next);
  writeFlag(READING_KEY, readingMode);
  applyCssVariables(current, currentAccent);
  listeners.forEach((listener) => listener());
}

export function getMonochrome() {
  return monochrome;
}

export function setMonochrome(next) {
  monochrome = Boolean(next);
  writeFlag(MONO_KEY, monochrome);
  applyCssVariables(current, currentAccent);
  listeners.forEach((listener) => listener());
}

function readStoredChoice(key, fallback, valid) {
  try {
    const stored = localStorage.getItem(key);
    return valid.has(stored) ? stored : fallback;
  } catch {
    return fallback;
  }
}

export function getPaperTone() {
  return paperTone;
}

export function setPaperTone(next) {
  if (!Object.values(PAPER_TONES).includes(next)) return;
  paperTone = next;
  try {
    localStorage.setItem(PAPER_TONE_KEY, next);
  } catch {
    /* ignore */
  }
  applyCssVariables(current, currentAccent);
  listeners.forEach((listener) => listener());
}

export function getUiDensity() {
  return uiDensity;
}

export function setUiDensity(next) {
  if (!Object.values(UI_DENSITIES).includes(next)) return;
  uiDensity = next;
  try {
    localStorage.setItem(UI_DENSITY_KEY, next);
  } catch {
    /* ignore */
  }
  applyCssVariables(current, currentAccent);
  listeners.forEach((listener) => listener());
}

export function getProjectionPreset() {
  return projectionPreset;
}

export function setProjectionPreset(next) {
  projectionPreset = Boolean(next);
  writeFlag(PROJECTION_PRESET_KEY, projectionPreset);
  applyCssVariables(current, currentAccent);
  listeners.forEach((listener) => listener());
}

export function getEpilepsySafeMode() {
  return epilepsySafeMode;
}

export function setEpilepsySafeMode(next) {
  epilepsySafeMode = Boolean(next);
  writeFlag(EPILEPSY_SAFE_KEY, epilepsySafeMode);
  applyCssVariables(current, currentAccent);
  listeners.forEach((listener) => listener());
}

export function useMonochrome() {
  return useSyncExternalStore(subscribeTheme, getMonochrome, () => false);
}

export function useHighContrast() {
  return useSyncExternalStore(subscribeTheme, getHighContrast, () => false);
}

export function useReadingMode() {
  return useSyncExternalStore(subscribeTheme, getReadingMode, () => false);
}

export function usePaperTone() {
  return useSyncExternalStore(subscribeTheme, getPaperTone, () => PAPER_TONES.default);
}

export function useUiDensity() {
  return useSyncExternalStore(subscribeTheme, getUiDensity, () => UI_DENSITIES.comfortable);
}

export function useProjectionPreset() {
  return useSyncExternalStore(subscribeTheme, getProjectionPreset, () => false);
}

export function useEpilepsySafeMode() {
  return useSyncExternalStore(subscribeTheme, getEpilepsySafeMode, () => false);
}

export function getAccentHex(themeValue = current, accentValue = currentAccent) {
  const option = ACCENT_MAP.get(accentValue) || ACCENT_MAP.get("azul");
  return themeValue === "dark" ? option.darkSwatch : option.swatch;
}

export function getTheme() {
  if (followsSystemTheme) return "system";
  return current;
}

export function getResolvedTheme() {
  return current;
}

export function getAccent() {
  return currentAccent;
}

export function subscribeTheme(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setTheme(next) {
  if (next === "system") {
    if (!isPersonalRepertoireAppearanceScope()) return;
    followsSystemTheme = true;
    current = readSystemTheme();
    try {
      localStorage.removeItem(THEME_KEY);
    } catch {
      /* ignore */
    }
    applyCssVariables(current, currentAccent);
    listeners.forEach((listener) => listener());
    return;
  }
  if (next !== "light" && next !== "dark") return;
  followsSystemTheme = false;
  current = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    /* ignore */
  }
  applyCssVariables(current, currentAccent);
  listeners.forEach((listener) => listener());
}

export function setAccent(next) {
  if (!VALID_ACCENTS.has(next)) return;
  currentAccent = next;
  try {
    localStorage.setItem(ACCENT_KEY, next);
  } catch {
    /* ignore */
  }
  applyCssVariables(current, currentAccent);
  listeners.forEach((listener) => listener());
}

export function toggleTheme() {
  setTheme(current === "dark" ? "light" : "dark");
}

export function initTheme() {
  if (typeof document === "undefined") return;
  const storedTheme = readStoredTheme();
  followsSystemTheme = storedTheme === null;
  current = storedTheme || readSystemTheme();
  currentAccent = readStoredAccent();
  highContrast = readStoredFlag(CONTRAST_KEY);
  readingMode = readStoredFlag(READING_KEY);
  monochrome = readStoredFlag(MONO_KEY);
  epilepsySafeMode = readStoredFlag(EPILEPSY_SAFE_KEY);
  paperTone = readStoredChoice(PAPER_TONE_KEY, PAPER_TONES.default, new Set(Object.values(PAPER_TONES)));
  uiDensity = readStoredChoice(UI_DENSITY_KEY, UI_DENSITIES.comfortable, new Set(Object.values(UI_DENSITIES)));
  projectionPreset = readStoredFlag(PROJECTION_PRESET_KEY);
  applyCssVariables(current, currentAccent);

  window.addEventListener(COMMUNITY_EVENT, () => {
    applyCssVariables(current, currentAccent);
    listeners.forEach((listener) => listener());
  });

  const colorScheme = window.matchMedia?.("(prefers-color-scheme: dark)");
  if (colorScheme) {
    const onSystemThemeChange = () => {
      if (!followsSystemTheme) return;
      current = readSystemTheme();
      applyCssVariables(current, currentAccent);
      listeners.forEach((listener) => listener());
    };
    colorScheme.addEventListener("change", onSystemThemeChange);
  }
}

export function useResolvedTheme() {
  return useSyncExternalStore(subscribeTheme, getResolvedTheme, () => "light");
}

export function useAccent() {
  return useSyncExternalStore(subscribeTheme, getAccent, () => "azul");
}

export function useTheme() {
  return useSyncExternalStore(subscribeTheme, getTheme, () => "system");
}