import { useCallback, useSyncExternalStore } from "react";

/** @deprecated mesmo valor; preferência controla notas do app e da comunidade. */
export const SHOW_VERSIONS_KEY = "coletanea-show-versions";

export const VERSION_NOTES_VISIBILITY_EVENT = "coletanea-version-notes-visibility-changed";

const listeners = new Set();

let preference = { visible: false, error: "" };

export function readVersionNotesVisible(storage = globalThis.localStorage) {
  try {
    return storage?.getItem(SHOW_VERSIONS_KEY) === "1";
  } catch {
    return false;
  }
}

/** @deprecated use readVersionNotesVisible */
export function readVersionsVisibility(storage) {
  return readVersionNotesVisible(storage);
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function loadPreference() {
  try {
    preference = { visible: readVersionNotesVisible(), error: "" };
  } catch (error) {
    console.error("Falha ao ler preferência de notas de versão:", error);
    preference = { visible: false, error: "Não foi possível ler a preferência de notas de versão." };
  }
  notifyListeners();
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return preference;
}

export function initVersionsPreference() {
  if (typeof window === "undefined") return;
  loadPreference();
  window.addEventListener("storage", (event) => {
    if (event.key === SHOW_VERSIONS_KEY || event.key === null) loadPreference();
  });
  window.addEventListener(VERSION_NOTES_VISIBILITY_EVENT, loadPreference);
}

export function useShowVersionNotes() {
  return useSyncExternalStore(
    subscribe,
    () => getSnapshot().visible,
    () => false,
  );
}

export function useVersionsPreference() {
  const current = useSyncExternalStore(subscribe, getSnapshot, () => ({ visible: false, error: "" }));

  const setVisible = useCallback((visible) => {
    try {
      localStorage.setItem(SHOW_VERSIONS_KEY, visible ? "1" : "0");
      preference = { visible: Boolean(visible), error: "" };
      notifyListeners();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(VERSION_NOTES_VISIBILITY_EVENT));
      }
    } catch (error) {
      console.error("Falha ao salvar preferência de notas de versão:", error);
      preference = { ...preference, error: "Não foi possível salvar a preferência de notas de versão." };
      notifyListeners();
    }
  }, []);

  return { ...current, setVisible };
}