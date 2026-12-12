import { useSyncExternalStore } from "react";
import { en } from "../locales/en.js";
import { es } from "../locales/es.js";

export const LANGUAGE_KEY = "coletanea-language";
export const LANGUAGE_OPTIONS = [
  { value: "device", labelKey: "Do dispositivo" },
  { value: "pt", label: "Português" },
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
];
const SUPPORTED = new Set(["pt", "en", "es"]);

let preference = "device";
let language = "pt";
const listeners = new Set();

export function languageFromDevice(locale = "") {
  const base = String(locale || "pt").toLowerCase().split("-")[0];
  return SUPPORTED.has(base) ? base : "pt";
}

export function resolveLanguage(pref, deviceLocale) {
  if (SUPPORTED.has(pref)) return pref;
  return languageFromDevice(deviceLocale);
}

function deviceLocale() {
  return typeof navigator === "undefined" ? "pt" : navigator.language || "pt";
}

function emit() {
  listeners.forEach((listener) => listener());
}

function applyDocumentLanguage() {
  if (typeof document !== "undefined") document.documentElement.lang = language === "pt" ? "pt-BR" : language;
}

export function readLanguagePreference(storage = globalThis.localStorage) {
  try {
    const stored = storage.getItem(LANGUAGE_KEY);
    if (stored === "device" || SUPPORTED.has(stored)) return stored;
  } catch {
    /* ignore */
  }
  return "device";
}

export function initI18n() {
  preference = readLanguagePreference();
  language = resolveLanguage(preference, deviceLocale());
  applyDocumentLanguage();
}

export function getLanguage() {
  return language;
}

export function getLanguagePreference() {
  return preference;
}

export function setLanguagePreference(next) {
  preference = next === "pt" || next === "en" || next === "es" ? next : "device";
  language = resolveLanguage(preference, deviceLocale());
  try {
    localStorage.setItem(LANGUAGE_KEY, preference);
  } catch {
    /* ignore */
  }
  applyDocumentLanguage();
  emit();
}

export function translate(text, vars, lang = language) {
  if (typeof text !== "string" || !text) return text ?? "";
  const table = lang === "en" ? en : lang === "es" ? es : null;
  let value = table?.[text] ?? text;
  if (vars) {
    for (const [key, replacement] of Object.entries(vars)) {
      value = value.replaceAll(`{${key}}`, String(replacement ?? ""));
    }
  }
  return value;
}

export function t(text, vars) {
  return translate(text, vars);
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function snapshot() {
  return language;
}

function preferenceSnapshot() {
  return preference;
}

export function useI18n() {
  const current = useSyncExternalStore(subscribe, snapshot, () => "pt");
  const currentPreference = useSyncExternalStore(subscribe, preferenceSnapshot, () => "device");
  return {
    language: current,
    preference: currentPreference,
    t: (text, vars) => translate(text, vars, current),
    setLanguagePreference,
  };
}
