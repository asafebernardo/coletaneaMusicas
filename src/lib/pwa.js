import { useState, useSyncExternalStore } from "react";

let deferredPrompt = null;
let isInstalled = false;
const listeners = new Set();
const audioListeners = new Set();
let audioStatus = { status: "starting", completed: 0, total: 0 };
let audioRegistration = null;
let audioSyncing = false;
let audioSyncAgain = false;
let serviceWorkerUrl = "";

function setAudioStatus(next) {
  audioStatus = next;
  audioListeners.forEach((listener) => listener());
}

export function useOfflineAudioStatus() {
  return useSyncExternalStore(
    (listener) => {
      audioListeners.add(listener);
      return () => audioListeners.delete(listener);
    },
    () => audioStatus,
    () => audioStatus,
  );
}

export function syncOfflineAudio() {
  if (!audioRegistration?.active) {
    if (serviceWorkerUrl) registerOfflineSupport(serviceWorkerUrl);
    return;
  }
  if (audioSyncing) {
    audioSyncAgain = true;
    return;
  }
  audioSyncing = true;
  setAudioStatus({ status: "starting", completed: 0, total: 0 });
  const channel = new MessageChannel();
  const timeout = window.setTimeout(() => {
    channel.port1.close();
    audioSyncing = false;
    audioSyncAgain = false;
    setAudioStatus({ status: "error", completed: 0, total: 0 });
  }, 10 * 60 * 1000);
  channel.port1.onmessage = (event) => {
    setAudioStatus(event.data);
    if (event.data.status === "ready" || event.data.status === "error") {
      window.clearTimeout(timeout);
      channel.port1.close();
      audioSyncing = false;
      if (audioSyncAgain) {
        audioSyncAgain = false;
        syncOfflineAudio();
      }
    }
  };
  audioRegistration.active.postMessage({ type: "SYNC_AUDIO" }, [channel.port2]);
}

export async function registerOfflineSupport(swUrl) {
  serviceWorkerUrl = swUrl;
  if (!("serviceWorker" in navigator)) {
    setAudioStatus({ status: "unsupported", completed: 0, total: 0 });
    return;
  }
  try {
    const registration = await navigator.serviceWorker.register(swUrl);
    const pending = registration.installing || registration.waiting;
    if (pending && pending.state !== "activated") {
      await new Promise((resolve, reject) => {
        const checkState = () => {
          if (pending.state === "activated") {
            pending.removeEventListener("statechange", checkState);
            resolve();
          } else if (pending.state === "redundant") {
            pending.removeEventListener("statechange", checkState);
            reject(new Error("Não foi possível ativar o suporte offline."));
          }
        };
        pending.addEventListener("statechange", checkState);
        checkState();
      });
    }
    audioRegistration = await navigator.serviceWorker.ready;
    syncOfflineAudio();
    window.addEventListener("online", syncOfflineAudio);
  } catch (error) {
    console.error("Falha ao ativar suporte offline:", error);
    setAudioStatus({ status: "error", completed: 0, total: 0 });
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

export function isStandaloneMode() {
  if (typeof window === "undefined") return false;
  const search = new URLSearchParams(window.location.search);
  if (search.get("pwa") === "1") return true;
  return (
    window.matchMedia?.("(display-mode: standalone)")?.matches ||
    window.navigator?.standalone === true
  );
}

export function isIosDevice() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent || "");
}

export function isMobileDevice() {
  if (typeof navigator === "undefined") return false;
  if (navigator.userAgentData?.mobile === true) return true;

  const userAgent = navigator.userAgent || "";
  if (/android|iphone|ipad|ipod|mobile|windows phone|blackberry|iemobile|opera mini|webos/i.test(userAgent)) {
    return true;
  }

  return /macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1;
}

async function detectInstalledApp() {
  if (isStandaloneMode()) {
    isInstalled = true;
    notify();
    return;
  }
  if (typeof navigator.getInstalledRelatedApps !== "function") return;
  try {
    const related = await navigator.getInstalledRelatedApps();
    if (related.length > 0) {
      isInstalled = true;
      notify();
    }
  } catch (error) {
    console.error("Falha ao verificar se o aplicativo está instalado:", error);
  }
}

export function initPwa() {
  if (typeof window === "undefined") return;
  isInstalled = isStandaloneMode();

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    if (!isStandaloneMode()) isInstalled = false;
    notify();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    isInstalled = true;
    notify();
  });

  const detect = () => {
    detectInstalledApp();
  };
  if (document.readyState === "complete") detect();
  else   window.addEventListener("load", detect);
  window.setTimeout(detect, 1500);

  if ("serviceWorker" in navigator) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController) return;
      window.location.reload();
    });
  }
}

export async function forceAppUpdate() {
  if (!("serviceWorker" in navigator)) return { status: "unsupported" };
  const registration = await navigator.serviceWorker.ready;
  const worker = registration.waiting || registration.active;
  if (worker) {
    try {
      worker.postMessage({ type: "SKIP_WAITING" });
    } catch {}
  }
  await registration.update();
  return { status: "updated" };
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return Boolean(deferredPrompt);
}

function getInstalledSnapshot() {
  return isInstalled || isStandaloneMode();
}

export function useCanPromptInstall() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

export function useIsPwaInstalled() {
  return useSyncExternalStore(subscribe, getInstalledSnapshot, () => false);
}

export async function triggerPwaInstall() {
  if (!deferredPrompt) return { outcome: "unavailable" };
  const promptEvent = deferredPrompt;
  deferredPrompt = null;
  notify();
  await promptEvent.prompt();
  const choice = await promptEvent.userChoice.catch(() => ({ outcome: "dismissed" }));
  return choice || { outcome: "dismissed" };
}

export function useInstallApp() {
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const [installStatus, setInstallStatus] = useState("");
  const [installError, setInstallError] = useState("");
  const canPrompt = useCanPromptInstall();
  const isInstalled = useIsPwaInstalled();
  const isMobile = isMobileDevice();
  const isIos = isIosDevice();

  const showManualInstall = () => {
    setInstallStatus("");
    if (isIos) setInstallError("A instalação automática não está disponível neste navegador.");
    else setShowInstallHelp(true);
  };

  const install = async () => {
    setInstallError("");
    setShowInstallHelp(false);
    if (isInstalled) {
      setInstallStatus("installed");
      return;
    }
    if (canPrompt) {
      try {
        const result = await triggerPwaInstall();
        if (result.outcome === "accepted") setInstallStatus("accepted");
        else if (result.outcome === "unavailable") showManualInstall();
        else setInstallStatus("dismissed");
      } catch (error) {
        setInstallError(
          error instanceof Error ? error.message : "Não foi possível iniciar a instalação.",
        );
      }
      return;
    }
    showManualInstall();
  };

  return {
    showInstallHelp,
    installStatus,
    installError,
    isInstalled,
    isMobile,
    isIos,
    install,
  };
}
