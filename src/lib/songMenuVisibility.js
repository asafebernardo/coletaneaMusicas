import { useEffect, useState } from "react";

export const SONG_MENU_VISIBILITY_EVENT = "coletanea-song-menu-visibility-changed";

/** Controle no menu ⋮ da letra para usuários finais. */
export const MENU_VISIBILITY = {
  hidden: "hidden",
  supportedOnly: "supported-only",
  showLocked: "show-locked",
};

const MODES = new Set(Object.values(MENU_VISIBILITY));

const CHRONO_KEY = "coletanea-song-menu-chrono-visibility";
const VOICES_KEY = "coletanea-song-menu-voices-visibility";
const CHORDS_KEY = "coletanea-song-menu-chords-visibility";

function normalizeMode(raw) {
  return MODES.has(raw) ? raw : MENU_VISIBILITY.hidden;
}

function readKey(key, defaultMode = MENU_VISIBILITY.hidden) {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null || raw === "") return defaultMode;
    return normalizeMode(raw);
  } catch {
    return defaultMode;
  }
}

function writeKey(key, mode) {
  const next = normalizeMode(mode);
  try {
    localStorage.setItem(key, next);
  } catch {
    /* ignore */
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SONG_MENU_VISIBILITY_EVENT));
  }
  return next;
}

export function readChronologyMenuVisibility() {
  return readKey(CHRONO_KEY);
}

export function writeChronologyMenuVisibility(mode) {
  return writeKey(CHRONO_KEY, mode);
}

export function readVoicesMenuVisibility() {
  return readKey(VOICES_KEY, MENU_VISIBILITY.showLocked);
}

export function writeVoicesMenuVisibility(mode) {
  return writeKey(VOICES_KEY, mode);
}

export function readChordsMenuVisibility() {
  return readKey(CHORDS_KEY, MENU_VISIBILITY.showLocked);
}

export function writeChordsMenuVisibility(mode) {
  return writeKey(CHORDS_KEY, mode);
}

export function resolveSongMenuOptionVisible(mode, { adminBypass = false, supported = false } = {}) {
  if (adminBypass) return true;
  const value = normalizeMode(mode);
  if (value === MENU_VISIBILITY.hidden) return false;
  if (value === MENU_VISIBILITY.supportedOnly) return Boolean(supported);
  if (value === MENU_VISIBILITY.showLocked) return true;
  return false;
}

export function resolveSongMenuOptionLocked(mode, { adminBypass = false, supported = false } = {}) {
  if (adminBypass) return false;
  return normalizeMode(mode) === MENU_VISIBILITY.showLocked && !supported;
}

/** Preferência em Configurações → Geral (membros não veem quando o menu está oculto). */
export function showChronologyUserSettings({ adminBypass = false, mode } = {}) {
  if (adminBypass) return true;
  return normalizeMode(mode ?? readChronologyMenuVisibility()) !== MENU_VISIBILITY.hidden;
}

export function showChordsUserSettings({ adminBypass = false, mode } = {}) {
  if (adminBypass) return true;
  return normalizeMode(mode ?? readChordsMenuVisibility()) !== MENU_VISIBILITY.hidden;
}

function useMenuVisibility(read, write) {
  const [mode, setModeState] = useState(read);

  useEffect(() => {
    const refresh = () => setModeState(read());
    window.addEventListener(SONG_MENU_VISIBILITY_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(SONG_MENU_VISIBILITY_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [read]);

  const setMode = (next) => setModeState(write(next));

  return { mode, setMode };
}

export function useChronologyMenuVisibility() {
  return useMenuVisibility(readChronologyMenuVisibility, writeChronologyMenuVisibility);
}

export function useVoicesMenuVisibility() {
  return useMenuVisibility(readVoicesMenuVisibility, writeVoicesMenuVisibility);
}

export function useChordsMenuVisibility() {
  return useMenuVisibility(readChordsMenuVisibility, writeChordsMenuVisibility);
}

export const MENU_VISIBILITY_OPTIONS = [
  {
    value: MENU_VISIBILITY.hidden,
    label: "Oculto para usuários",
    description: "Usuários finais não veem a opção no menu da letra.",
  },
  {
    value: MENU_VISIBILITY.supportedOnly,
    label: "Só com suporte",
    description: "Mostra apenas em músicas que suportam o recurso.",
  },
  {
    value: MENU_VISIBILITY.showLocked,
    label: "Mostrar bloqueado",
    description: "Sempre visível; fica desativado quando a música não suporta.",
  },
];