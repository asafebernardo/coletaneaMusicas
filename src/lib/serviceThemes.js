import { useEffect, useMemo, useState } from "react";

const SERVICE_THEMES_KEY = "coletanea-service-themes";
const SERVICE_THEMES_EVENT = "coletanea-service-themes-changed";

/**
 * Tema padrão pré-cadastrado que será gravado no localStorage do usuário final
 * quando não houver nenhum tema salvo. Ajuste weekday, start, end e songIds
 * conforme a regra do seu ADM (exemplo abaixo: domingo, 08:00-12:00, música id 1).
 */
export const DEFAULT_SERVICE_THEMES = [
  {
    id: "default-domingo-manha",
    name: "",
    weekday: 0, // Domingo
    start: "08:00",
    end: "12:00",
    songIds: [1],
    blockPlayback: false,
  },
];

export const WEEKDAYS = [
  { id: 0, label: "Domingo" },
  { id: 1, label: "Segunda-feira" },
  { id: 2, label: "Terça-feira" },
  { id: 3, label: "Quarta-feira" },
  { id: 4, label: "Quinta-feira" },
  { id: 5, label: "Sexta-feira" },
  { id: 6, label: "Sábado" },
];

function createThemeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function minutesOf(time) {
  const match = /^(\d{2}):(\d{2})$/.exec(String(time ?? ""));
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

function isSongId(id) {
  const numericId = Number(id);
  return Number.isSafeInteger(numericId) && numericId > 0;
}

export function normalizeServiceTheme(theme) {
  if (!theme || typeof theme !== "object") throw new Error("theme_invalid");
  const weekday = Number(theme.weekday);
  const start = String(theme.start ?? "");
  const end = String(theme.end ?? "");
  const songIds = Array.isArray(theme.songIds) ? [...new Set(theme.songIds.map(Number))] : [];
  if (!WEEKDAYS.some((day) => day.id === weekday)) throw new Error("theme_weekday_invalid");
  const startMinutes = minutesOf(start);
  const endMinutes = minutesOf(end);
  if (startMinutes == null || endMinutes == null || endMinutes <= startMinutes) {
    throw new Error("theme_time_invalid");
  }
  if (!songIds.every(isSongId)) throw new Error("theme_songs_required");
  return {
    id: typeof theme.id === "string" && theme.id ? theme.id : createThemeId(),
    name: "",
    weekday,
    start,
    end,
    songIds,
    blockPlayback: theme.blockPlayback === true,
  };
}

export function parseServiceThemes(value) {
  if (value == null || value === "") return [];
  const parsed = JSON.parse(value);
  if (!Array.isArray(parsed)) throw new Error("theme_storage_invalid");
  return parsed.map(normalizeServiceTheme);
}

export function readServiceThemes(storage = localStorage) {
  try {
    const value = storage.getItem(SERVICE_THEMES_KEY);
    if (value == null || value === "") {
      const themes = DEFAULT_SERVICE_THEMES;
      // Persiste o tema padrão no localStorage do usuário final
      try {
        storage.setItem(SERVICE_THEMES_KEY, JSON.stringify(themes));
      } catch {
        // storage pode estar indisponível; segue retornando o default em memória
      }
      return themes;
    }
    return parseServiceThemes(value);
  } catch {
    return DEFAULT_SERVICE_THEMES;
  }
}

function writeServiceThemes(themes, storage = localStorage) {
  try {
    storage.setItem(SERVICE_THEMES_KEY, JSON.stringify(themes));
  } catch {
    throw new Error("theme_storage_write");
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(SERVICE_THEMES_EVENT));
  return themes;
}

export function saveServiceTheme(theme, storage = localStorage) {
  const nextTheme = normalizeServiceTheme(theme);
  const current = readServiceThemes(storage);
  const exists = current.some((item) => item.id === nextTheme.id);
  const next = exists
    ? current.map((item) => (item.id === nextTheme.id ? nextTheme : item))
    : [...current, nextTheme];
  return writeServiceThemes(next, storage);
}

export function deleteServiceTheme(id, storage = localStorage) {
  const next = readServiceThemes(storage).filter((theme) => theme.id !== id);
  return writeServiceThemes(next, storage);
}

export function resolveServiceWindow(themes, date = new Date()) {
  const weekday = date.getDay();
  const now = date.getHours() * 60 + date.getMinutes();
  const active = themes.filter((theme) => {
    if (theme.weekday !== weekday) return false;
    const start = minutesOf(theme.start);
    const end = minutesOf(theme.end);
    if (start == null || end == null || end <= start) return false;
    return now >= start && now < end;
  });
  if (active.length === 0) {
    return { active: false, songIds: null, blockPlayback: false, themes: [] };
  }
  return {
    active: true,
    songIds: new Set(active.flatMap((theme) => theme.songIds)),
    blockPlayback: active.some((theme) => theme.blockPlayback),
    themes: active,
  };
}

export function songAllowedInService(window, songId) {
  if (!window.active) return true;
  return window.songIds.has(Number(songId));
}

export function filterServiceSongs(songs, window) {
  if (!window.active) return songs;
  return songs.filter((song) => window.songIds.has(Number(song.id)));
}

export function weekdayLabel(id) {
  return WEEKDAYS.find((day) => day.id === id)?.label ?? "";
}

export function serviceThemeSchedule(theme) {
  return `${weekdayLabel(theme.weekday)} · ${theme.start}–${theme.end}`;
}

export function useServiceThemes() {
  const [themes, setThemes] = useState(() => readServiceThemes());
  const [now, setNow] = useState(() => new Date());
  const [error, setError] = useState("");

  useEffect(() => {
    const sync = () => setThemes(readServiceThemes());
    const tick = () => setNow(new Date());
    const timer = window.setInterval(tick, 15000);
    window.addEventListener(SERVICE_THEMES_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(SERVICE_THEMES_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const serviceWindow = useMemo(() => resolveServiceWindow(themes, now), [themes, now]);

  const save = (theme) => {
    try {
      const next = saveServiceTheme(theme);
      setThemes(next);
      setError("");
      return true;
    } catch (err) {
      setError(messageForServiceThemeError(err));
      return false;
    }
  };

  const remove = (id) => {
    try {
      setThemes(deleteServiceTheme(id));
      setError("");
      return true;
    } catch (err) {
      setError(messageForServiceThemeError(err));
      return false;
    }
  };

  return { ...serviceWindow, themes, error, save, remove, clearError: () => setError("") };
}

export function messageForServiceThemeError(error) {
  if (error?.message === "theme_weekday_invalid") return "Escolha o dia da semana.";
  if (error?.message === "theme_time_invalid") return "O horário final precisa ser depois do inicial.";
  if (error?.message === "theme_songs_required") return "Escolha ao menos uma letra.";
  if (error?.message === "theme_storage_write") return "Não foi possível salvar o tema neste dispositivo.";
  return "Não foi possível salvar o tema.";
}
