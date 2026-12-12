import { useCallback, useSyncExternalStore } from "react";

export const SONG_META_PLACEMENT_KEY = "coletanea-song-meta-placement";
export const SONG_META_HEADER_CENTER_KEY = "coletanea-song-meta-header-center";
export const SONG_META_PREFERENCE_EVENT = "coletanea-song-meta-preference-changed";

const PLACEMENTS = new Set(["content", "header"]);

const listeners = new Set();

let snapshot = { placement: "content", headerCentered: false };

export function readSongMetaPlacement(storage = globalThis.localStorage) {
  try {
    const stored = storage?.getItem(SONG_META_PLACEMENT_KEY);
    return PLACEMENTS.has(stored) ? stored : "content";
  } catch {
    return "content";
  }
}

export function readSongMetaHeaderCentered(storage = globalThis.localStorage) {
  try {
    return storage?.getItem(SONG_META_HEADER_CENTER_KEY) === "1";
  } catch {
    return false;
  }
}

function loadSnapshot(storage = globalThis.localStorage) {
  snapshot = {
    placement: readSongMetaPlacement(storage),
    headerCentered: readSongMetaHeaderCentered(storage),
  };
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return snapshot;
}

function persistAndNotify(write) {
  try {
    write();
    loadSnapshot();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(SONG_META_PREFERENCE_EVENT));
    }
  } catch (error) {
    console.error("Falha ao salvar preferência de título da música:", error);
  }
}

export function initSongMetaDisplayPreference() {
  if (typeof window === "undefined") return;
  loadSnapshot();
  window.addEventListener("storage", (event) => {
    if (
      event.key === SONG_META_PLACEMENT_KEY ||
      event.key === SONG_META_HEADER_CENTER_KEY ||
      event.key === null
    ) {
      loadSnapshot();
    }
  });
  window.addEventListener(SONG_META_PREFERENCE_EVENT, () => loadSnapshot());
}

export function useSongMetaDisplayPreference() {
  const current = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => ({ placement: "content", headerCentered: false }),
  );

  const setPlacement = useCallback((placement) => {
    if (!PLACEMENTS.has(placement)) return;
    persistAndNotify(() => {
      localStorage.setItem(SONG_META_PLACEMENT_KEY, placement);
      if (placement === "content") {
        localStorage.setItem(SONG_META_HEADER_CENTER_KEY, "0");
      }
    });
  }, []);

  const setHeaderCentered = useCallback((centered) => {
    if (current.placement !== "header") return;
    persistAndNotify(() => {
      localStorage.setItem(SONG_META_HEADER_CENTER_KEY, centered ? "1" : "0");
    });
  }, [current.placement]);

  return { ...current, setPlacement, setHeaderCentered };
}

export function songMetaInHeader(placement = snapshot.placement) {
  return placement === "header";
}