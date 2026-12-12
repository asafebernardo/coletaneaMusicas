import { useCallback, useSyncExternalStore } from "react";
import { fontLimits, readFontSize, writeFontSize } from "./songs.js";

export const COLORBLIND_TYPES = {
  off: "off",
  deuteranopia: "deuteranopia",
  protanopia: "protanopia",
  tritanopia: "tritanopia",
};

const VALID_COLORBLIND = new Set(Object.values(COLORBLIND_TYPES));

export const LYRIC_SPACING = {
  line: { normal: "normal", relaxed: "relaxed", loose: "loose" },
  letter: { normal: "normal", wide: "wide" },
};

const KEYS = {
  reduceMotion: "coletanea-reduce-motion",
  largeTouch: "coletanea-large-touch",
  underlineLinks: "coletanea-underline-links",
  colorblindType: "coletanea-colorblind-type",
  simplifiedUi: "coletanea-simplified-ui",
  lyricContrast: "coletanea-lyric-contrast",
  lyricLineHeight: "coletanea-lyric-line-height",
  lyricLetterSpacing: "coletanea-lyric-letter-spacing",
};

export const ACCESSIBILITY_PREFS_EVENT = "coletanea-accessibility-prefs-changed";

const listeners = new Set();

let state = {
  reduceMotion: false,
  largeTouch: false,
  underlineLinks: false,
  colorblindType: COLORBLIND_TYPES.off,
  simplifiedUi: false,
  lyricContrast: false,
  lyricLineHeight: LYRIC_SPACING.line.normal,
  lyricLetterSpacing: LYRIC_SPACING.letter.normal,
  defaultFontSize: readFontSize(),
};

function notify() {
  listeners.forEach((listener) => listener());
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(ACCESSIBILITY_PREFS_EVENT));
  }
}

function readFlag(key) {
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

function readColorblindType() {
  try {
    const stored = localStorage.getItem(KEYS.colorblindType);
    if (VALID_COLORBLIND.has(stored)) return stored;
    if (localStorage.getItem("coletanea-colorblind") === "1") {
      localStorage.removeItem("coletanea-colorblind");
      return COLORBLIND_TYPES.deuteranopia;
    }
  } catch {
    /* ignore */
  }
  return COLORBLIND_TYPES.off;
}

function applyToDocument() {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const setFlag = (name, on) => {
    if (on) root.dataset[name] = "on";
    else delete root.dataset[name];
  };

  setFlag("reduceMotion", state.reduceMotion);
  setFlag("largeTouch", state.largeTouch);
  setFlag("underlineLinks", state.underlineLinks);
  setFlag("simplifiedUi", state.simplifiedUi);
  setFlag("lyricContrast", state.lyricContrast);

  if (state.colorblindType && state.colorblindType !== COLORBLIND_TYPES.off) {
    root.dataset.colorblindType = state.colorblindType;
    delete root.dataset.colorblind;
  } else {
    delete root.dataset.colorblindType;
    delete root.dataset.colorblind;
  }

  root.dataset.lyricLineHeight = state.lyricLineHeight;
  root.dataset.lyricLetterSpacing = state.lyricLetterSpacing;
}

function loadState() {
  state = {
    reduceMotion: readFlag(KEYS.reduceMotion),
    largeTouch: readFlag(KEYS.largeTouch),
    underlineLinks: readFlag(KEYS.underlineLinks),
    colorblindType: readColorblindType(),
    simplifiedUi: readFlag(KEYS.simplifiedUi),
    lyricContrast: readFlag(KEYS.lyricContrast),
    lyricLineHeight: localStorage.getItem(KEYS.lyricLineHeight) || LYRIC_SPACING.line.normal,
    lyricLetterSpacing: localStorage.getItem(KEYS.lyricLetterSpacing) || LYRIC_SPACING.letter.normal,
    defaultFontSize: readFontSize(),
  };
  if (!Object.values(LYRIC_SPACING.line).includes(state.lyricLineHeight)) {
    state.lyricLineHeight = LYRIC_SPACING.line.normal;
  }
  if (!Object.values(LYRIC_SPACING.letter).includes(state.lyricLetterSpacing)) {
    state.lyricLetterSpacing = LYRIC_SPACING.letter.normal;
  }
  applyToDocument();
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

export function initAccessibilityPrefs() {
  if (typeof window === "undefined") return;
  loadState();
  window.addEventListener("storage", (event) => {
    if (Object.values(KEYS).includes(event.key) || event.key === null) loadState();
  });
}

export function reapplyAccessibilityPrefs() {
  loadState();
  notify();
}

export function useAccessibilityPrefs() {
  return useSyncExternalStore(subscribe, getSnapshot, () => state);
}

export function setReduceMotion(value) {
  state.reduceMotion = Boolean(value);
  writeFlag(KEYS.reduceMotion, state.reduceMotion);
  applyToDocument();
  notify();
}

export function setLargeTouchTargets(value) {
  state.largeTouch = Boolean(value);
  writeFlag(KEYS.largeTouch, state.largeTouch);
  applyToDocument();
  notify();
}

export function setUnderlineLinks(value) {
  state.underlineLinks = Boolean(value);
  writeFlag(KEYS.underlineLinks, state.underlineLinks);
  applyToDocument();
  notify();
}

export function setColorblindType(type) {
  state.colorblindType = VALID_COLORBLIND.has(type) ? type : COLORBLIND_TYPES.off;
  try {
    localStorage.setItem(KEYS.colorblindType, state.colorblindType);
  } catch {
    /* ignore */
  }
  applyToDocument();
  notify();
}

export function setSimplifiedUi(value) {
  state.simplifiedUi = Boolean(value);
  writeFlag(KEYS.simplifiedUi, state.simplifiedUi);
  applyToDocument();
  notify();
}

export function setLyricHighContrast(value) {
  state.lyricContrast = Boolean(value);
  writeFlag(KEYS.lyricContrast, state.lyricContrast);
  applyToDocument();
  notify();
}

export function setLyricLineHeight(value) {
  if (!Object.values(LYRIC_SPACING.line).includes(value)) return;
  state.lyricLineHeight = value;
  try {
    localStorage.setItem(KEYS.lyricLineHeight, value);
  } catch {
    /* ignore */
  }
  applyToDocument();
  notify();
}

export function setLyricLetterSpacing(value) {
  if (!Object.values(LYRIC_SPACING.letter).includes(value)) return;
  state.lyricLetterSpacing = value;
  try {
    localStorage.setItem(KEYS.lyricLetterSpacing, value);
  } catch {
    /* ignore */
  }
  applyToDocument();
  notify();
}

export function setDefaultFontSize(size) {
  const next = Math.min(fontLimits.max, Math.max(fontLimits.min, Number(size)));
  writeFontSize(next);
  state.defaultFontSize = next;
  notify();
}

export function useDefaultFontSize() {
  const prefs = useAccessibilityPrefs();
  const setSize = useCallback((size) => setDefaultFontSize(size), []);
  return [prefs.defaultFontSize, setSize];
}