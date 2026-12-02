import { useSyncExternalStore } from "react";
import { APP_VERSION, getRelease } from "../data/releases.js";

const PREF_KEY = "coletanea-notifications";
const ASKED_KEY = "coletanea-notifications-asked";
const VERSION_KEY = "coletanea-last-version";
const PROGRESS_TAG = "coletanea-sync";
const UPDATE_TAG = "coletanea-update";
const PROGRESS_STEP = 5;
const PROGRESS_MIN_INTERVAL = 1200;

const listeners = new Set();
let lastProgressPercent = -1;
let lastProgressAt = 0;
let progressShown = false;
let doneTimer = null;

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function notificationsSupported() {
  return (
    typeof window !== "undefined" &&
    "Notification" in window &&
    "serviceWorker" in navigator
  );
}

export function getNotificationPermission() {
  return notificationsSupported() ? Notification.permission : "unsupported";
}

/** Notificações só são enviadas com permissão do navegador e preferência não desligada. */
export function notificationsEnabled() {
  return getNotificationPermission() === "granted" && readStorage(PREF_KEY) !== "off";
}

export function shouldAskNotificationPermission() {
  return getNotificationPermission() === "default" && readStorage(ASKED_KEY) !== "1";
}

export function dismissNotificationPrompt() {
  writeStorage(ASKED_KEY, "1");
  notifyListeners();
}

export async function enableNotifications() {
  if (!notificationsSupported()) return "unsupported";
  writeStorage(ASKED_KEY, "1");
  let permission = Notification.permission;
  if (permission === "default") permission = await Notification.requestPermission();
  writeStorage(PREF_KEY, permission === "granted" ? "on" : "off");
  notifyListeners();
  return permission;
}

export function disableNotifications() {
  writeStorage(PREF_KEY, "off");
  closeNotification(PROGRESS_TAG);
  notifyListeners();
}

function snapshot() {
  return `${getNotificationPermission()}|${readStorage(PREF_KEY)}|${readStorage(ASKED_KEY)}`;
}

export function useNotificationState() {
  const key = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    snapshot,
    () => "unsupported||",
  );
  const permission = key.split("|")[0];
  return {
    supported: permission !== "unsupported",
    permission,
    enabled: notificationsEnabled(),
    shouldAsk: shouldAskNotificationPermission(),
  };
}

async function getRegistration() {
  if (!notificationsSupported()) return null;
  try {
    return await navigator.serviceWorker.ready;
  } catch {
    return null;
  }
}

function assetUrl(file, registration) {
  return new URL(file, registration.scope).href;
}

async function show(title, options) {
  if (!notificationsEnabled()) return false;
  const registration = await getRegistration();
  if (!registration) return false;
  try {
    await registration.showNotification(title, {
      icon: assetUrl("icon-192.png", registration),
      badge: assetUrl("icon-192.png", registration),
      ...options,
    });
    return true;
  } catch (error) {
    console.error("Falha ao exibir notificação:", error);
    return false;
  }
}

async function closeNotification(tag) {
  const registration = await getRegistration();
  if (!registration) return;
  const items = await registration.getNotifications({ tag });
  items.forEach((item) => item.close());
}

export function formatProgressBar(percent, size = 10) {
  const clamped = Math.max(0, Math.min(100, percent));
  const filled = Math.round((clamped / 100) * size);
  return "▰".repeat(filled) + "▱".repeat(size - filled);
}

export function formatProgressBody({ processed = 0, total = 0 }) {
  const percent = total > 0 ? Math.floor((processed / total) * 100) : 0;
  return `${formatProgressBar(percent)} ${percent}%\n${processed} de ${total} prévias`;
}

/** Acompanha a sincronização de áudio e mostra o carregamento quando há músicas sendo baixadas. */
export function handleSyncNotification(status) {
  if (!status) return;
  if (status.status === "downloading" && status.downloadStarted && status.total > 0) {
    if (doneTimer) {
      window.clearTimeout(doneTimer);
      doneTimer = null;
    }
    const percent = Math.floor((status.processed / status.total) * 100);
    const now = Date.now();
    const changedEnough = percent - lastProgressPercent >= PROGRESS_STEP;
    if (progressShown && !changedEnough && now - lastProgressAt < PROGRESS_MIN_INTERVAL) return;
    lastProgressPercent = percent;
    lastProgressAt = now;
    progressShown = true;
    show("Atualizando a Coletânea", {
      body: formatProgressBody(status),
      tag: PROGRESS_TAG,
      silent: true,
      requireInteraction: false,
      data: {},
    });
    return;
  }

  if (!progressShown) return;
  if (status.status === "ready") {
    progressShown = false;
    lastProgressPercent = -1;
    show("Atualização concluída", {
      body: `${status.completed} prévias disponíveis para ouvir offline.`,
      tag: PROGRESS_TAG,
      silent: true,
      data: {},
    });
    doneTimer = window.setTimeout(() => closeNotification(PROGRESS_TAG), 6000);
  } else if (status.status === "error") {
    progressShown = false;
    lastProgressPercent = -1;
    closeNotification(PROGRESS_TAG);
  }
}

export function buildUpdateBody(release, versao = APP_VERSION) {
  const notas = release?.notas ?? [];
  const highlights = notas.slice(0, 3).map((nota) => `• ${nota}`).join("\n");
  const more = notas.length > 3 ? `\n+${notas.length - 3} novidades` : "";
  return `Versão ${versao}${release?.titulo ? ` — ${release.titulo}` : ""}\n${highlights}${more}\nToque para ver todas as alterações.`;
}

/**
 * Compara a versão salva com a atual. Na primeira abertura só registra a versão;
 * depois de uma atualização, avisa qual é a nova versão e suas notas.
 */
export async function announceVersionUpdate() {
  const previous = readStorage(VERSION_KEY);
  writeStorage(VERSION_KEY, APP_VERSION);
  if (!previous || previous === APP_VERSION) return false;
  return show("Aplicativo atualizado", {
    body: buildUpdateBody(getRelease(APP_VERSION)),
    tag: UPDATE_TAG,
    data: { path: "/versoes" },
  });
}
