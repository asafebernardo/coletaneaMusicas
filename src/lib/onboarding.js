import { useSyncExternalStore } from "react";

export const ONBOARDING_KEY = "coletanea-onboarding";
export const ONBOARDING_EVENT = "coletanea-onboarding-change";
export const ONBOARDING_PATHS = ["pessoal", "comunidade"];

const EMPTY = { completed: false, path: "" };
let snapshot = EMPTY;

function parseOnboarding(raw) {
  try {
    const parsed = JSON.parse(raw || "null");
    if (!parsed || parsed.completed !== true) return EMPTY;
    const path = parsed.path === "comunidade" ? "comunidade" : "pessoal";
    return { completed: true, path };
  } catch {
    return EMPTY;
  }
}

export function readOnboarding(storage = globalThis.localStorage) {
  try {
    return parseOnboarding(storage.getItem(ONBOARDING_KEY));
  } catch {
    return EMPTY;
  }
}

function sameState(a, b) {
  return a.completed === b.completed && a.path === b.path;
}

function refreshSnapshot() {
  const next = readOnboarding(localStorage);
  if (!sameState(snapshot, next)) snapshot = next;
  return snapshot;
}

export function completeOnboarding(path, storage = globalThis.localStorage) {
  const next = {
    completed: true,
    path: path === "comunidade" ? "comunidade" : "pessoal",
    at: new Date().toISOString(),
  };
  storage.setItem(ONBOARDING_KEY, JSON.stringify(next));
  if (typeof window !== "undefined") window.dispatchEvent(new Event(ONBOARDING_EVENT));
  return next;
}

function subscribe(listener) {
  window.addEventListener(ONBOARDING_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(ONBOARDING_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

export function useOnboarding() {
  return useSyncExternalStore(subscribe, refreshSnapshot, () => EMPTY);
}
