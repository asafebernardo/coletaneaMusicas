import { useSyncExternalStore } from "react";
import { OFFICIAL_THEMES } from "../data/officialThemes.js";
import { canManageSongs } from "./songs.js";

export const APP_THEMES_KEY = "coletanea-app-visual-themes";

const EMPTY = { activeId: "", custom: [] };

let state = null;
const listeners = new Set();

export function normalizeHex(value) {
  const text = String(value ?? "").trim();
  return /^#[0-9a-fA-F]{6}$/.test(text) ? text.toLowerCase() : "";
}

export function clampPatternOpacity(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0.05;
  return Math.min(0.08, Math.max(0.03, number));
}

export function clampImageOpacity(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0.15;
  return Math.min(0.35, Math.max(0.05, Math.round(number * 100) / 100));
}

function imageValue(value) {
  return typeof value === "string" && value.startsWith("data:image/") ? value : "";
}

function cleanCustom(theme) {
  const headerBgColor = normalizeHex(theme?.headerBgColor);
  const pageBgColor = normalizeHex(theme?.pageBgColor) || "#121212";
  const textColor = normalizeHex(theme?.textColor) || "#ffffff";
  const customImageUrl = imageValue(theme?.customImageUrl);
  const name = String(theme?.name ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
  if (!name || !headerBgColor || !customImageUrl || !theme?.id) return null;
  return {
    id: String(theme.id),
    name,
    category: "custom",
    headerBgColor,
    pageBgColor,
    textColor,
    customImageUrl,
    customImageOpacity: clampImageOpacity(theme.customImageOpacity),
  };
}

export function readAppThemes(storage = globalThis.localStorage) {
  try {
    const parsed = JSON.parse(storage.getItem(APP_THEMES_KEY) || "");
    const custom = Array.isArray(parsed?.custom) ? parsed.custom.map(cleanCustom).filter(Boolean) : [];
    const activeId = typeof parsed?.activeId === "string" ? parsed.activeId : "";
    return { activeId, custom };
  } catch {
    return { activeId: "", custom: [] };
  }
}

function remember(next) {
  state = next;
  listeners.forEach((listener) => listener());
}

function persist(next, storage) {
  storage.setItem(APP_THEMES_KEY, JSON.stringify(next));
  if (storage === globalThis.localStorage) remember(next);
  return next;
}

function currentStore(storage = globalThis.localStorage) {
  if (storage === globalThis.localStorage && state) return state;
  return readAppThemes(storage);
}

export function listVisualThemes(storage = globalThis.localStorage) {
  return [...OFFICIAL_THEMES, ...currentStore(storage).custom];
}

export function findVisualTheme(id, storage = globalThis.localStorage) {
  if (!id) return null;
  return listVisualThemes(storage).find((theme) => theme.id === id) || null;
}

export function activeVisualTheme(storage = globalThis.localStorage) {
  const stored = currentStore(storage);
  return findVisualTheme(stored.activeId, storage);
}

function premiumAllowed(override) {
  if (typeof override === "boolean") return override;
  try {
    return canManageSongs();
  } catch {
    return false;
  }
}

export function selectVisualTheme(id, options = {}) {
  const storage = options.storage || globalThis.localStorage;
  const theme = id ? findVisualTheme(id, storage) : null;
  if (id && !theme) return { ok: false, reason: "ausente" };
  if (theme?.category === "premium" && !premiumAllowed(options.premium)) {
    return { ok: false, reason: "premium" };
  }
  const next = { ...currentStore(storage), activeId: theme ? theme.id : "" };
  persist(next, storage);
  return { ok: true, theme };
}

export function saveCustomTheme(draft, options = {}) {
  const storage = options.storage || globalThis.localStorage;
  if (!premiumAllowed(options.premium)) return { ok: false, reason: "premium" };
  const theme = cleanCustom({
    ...draft,
    id: draft?.id || `custom-${Date.now().toString(36)}`,
    category: "custom",
  });
  if (!theme) return { ok: false, reason: "invalido" };
  const stored = currentStore(storage);
  const custom = stored.custom.some((item) => item.id === theme.id)
    ? stored.custom.map((item) => (item.id === theme.id ? theme : item))
    : [...stored.custom, theme];
  persist({ ...stored, custom }, storage);
  return { ok: true, theme };
}

export function deleteCustomTheme(id, options = {}) {
  const storage = options.storage || globalThis.localStorage;
  const stored = currentStore(storage);
  const custom = stored.custom.filter((theme) => theme.id !== id);
  persist({
    activeId: stored.activeId === id ? "" : stored.activeId,
    custom,
  }, storage);
  return { ok: true };
}

export function svgDataUri(svg) {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function subscribeAppThemes(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function snapshot() {
  if (!state) state = readAppThemes();
  return state;
}

export function useAppThemes() {
  return useSyncExternalStore(subscribeAppThemes, snapshot, () => EMPTY);
}

export function useActiveVisualTheme() {
  const stored = useAppThemes();
  return findVisualTheme(stored.activeId) || null;
}
