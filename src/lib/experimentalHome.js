import { useEffect, useMemo, useState } from "react";
import { useActiveCommunity } from "./communities.js";
import { useCustomerPlan } from "./customerPlan.js";
import { songHasVoices } from "./voices.js";

export const EXPERIMENTAL_HOME_KEY = "coletanea-experimental-home";
export const HOME_ENTRY_KEY = "coletanea-home-entry";
export const HOME_ENTRY_CONSUMED_KEY = "coletanea-home-entry-consumed";
export const HOME_ENTRY_EVENT = "coletanea-home-entry-change";
export const HOME_ENTRY_IDS = ["letras", "cifras", "projecao", "playlists"];
const CHANGE_EVENT = "coletanea-experimental-home-change";

function scopedHomeEntryKey(communityId) {
  return communityId ? `${HOME_ENTRY_KEY}:${communityId}` : HOME_ENTRY_KEY;
}

export function readHomeEntry(storage, community) {
  try {
    const scoped = community?.id ? storage.getItem(scopedHomeEntryKey(community.id)) : null;
    if (HOME_ENTRY_IDS.includes(scoped)) return scoped;
    if (community?.homePadrao === "letras" || community?.homePadrao === "cifras") return community.homePadrao;
    const value = storage.getItem(HOME_ENTRY_KEY);
    return HOME_ENTRY_IDS.includes(value) ? value : "";
  } catch {
    return "";
  }
}

export function writeHomeEntry(id, storage, communityId) {
  if (!HOME_ENTRY_IDS.includes(id)) throw new Error("Atalho da home inválido.");
  storage.setItem(scopedHomeEntryKey(communityId), id);
  emitHomeEntryChange(storage);
}

function emitHomeEntryChange(storage) {
  if (typeof window === "undefined") return;
  try {
    if (storage === localStorage) window.dispatchEvent(new Event(HOME_ENTRY_EVENT));
  } catch {
    // localStorage pode estar indisponível
  }
}

export function navForHomeEntry(id) {
  if (id === "letras") return { id, label: "Letras", to: "/catalog/lyrics" };
  if (id === "cifras") return { id, label: "Cifras", to: "/catalog" };
  if (id === "playlists") return { id, label: "Playlists", to: "/previews" };
  if (id === "projecao") return { id, label: "Projeção", to: "/projection" };
  return { id: "", label: "Músicas", to: "/catalog" };
}

export function homeNavIsActive(pathname, to) {
  if (to === "/catalog/lyrics" || to === "/catalog") {
    return pathname === "/catalog" || pathname.startsWith("/catalog/") || pathname.startsWith("/songs/");
  }
  if (to === "/previews") return pathname === "/previews" || pathname.startsWith("/previews/");
  if (to === "/projection") return pathname === "/projection" || pathname.startsWith("/projection/");
  return pathname === to;
}

export function useHomeNav() {
  const community = useActiveCommunity();
  const { canViewLyrics, canViewChords, canUseProjection, isCommunityMember } = useCustomerPlan();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const sync = () => setTick((value) => value + 1);
    window.addEventListener("storage", sync);
    window.addEventListener(HOME_ENTRY_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(HOME_ENTRY_EVENT, sync);
    };
  }, []);
  return useMemo(() => {
    const homeEntry = readHomeEntry(localStorage, community);
    if (!isCommunityMember) return navForHomeEntry(homeEntry);
    if (!canViewLyrics && !canViewChords && canUseProjection) return navForHomeEntry("projecao");
    if (homeEntry === "cifras" && !canViewChords) return navForHomeEntry("letras");
    if (homeEntry === "letras" && !canViewLyrics && canViewChords) return navForHomeEntry("cifras");
    if (homeEntry === "projecao" && !canUseProjection) {
      return navForHomeEntry(canViewLyrics ? "letras" : "cifras");
    }
    return navForHomeEntry(homeEntry);
  }, [community, tick, isCommunityMember, canViewLyrics, canViewChords, canUseProjection]);
}

export function consumeHomeEntry(storage) {
  if (storage.getItem(HOME_ENTRY_CONSUMED_KEY) === "1") return false;
  storage.setItem(HOME_ENTRY_CONSUMED_KEY, "1");
  return true;
}

export function pathForHomeEntry(id) {
  if (id === "letras") return "/catalog/lyrics";
  if (id === "playlists") return "/previews";
  return "/";
}

export function applyCommunityHomePadrao(community, storage) {
  if (!community?.id) return "";
  const store = storage;
  const scoped = store.getItem(scopedHomeEntryKey(community.id));
  if (!HOME_ENTRY_IDS.includes(scoped)) {
    const padrao = community.homePadrao === "cifras" ? "cifras" : "letras";
    store.setItem(scopedHomeEntryKey(community.id), padrao);
  }
  store.removeItem(HOME_ENTRY_CONSUMED_KEY);
  emitHomeEntryChange(store);
  return readHomeEntry(store, community);
}

export function readExperimentalHome(storage) {
  return storage.getItem(EXPERIMENTAL_HOME_KEY) === "1";
}

export function filterExperimentalSongs(songs, mode) {
  if (mode === "vozes") return songs.filter(songHasVoices);
  if (mode === "letras") {
    return songs.filter((song) => Boolean(String(song.letra ?? "").trim() || String(song.refrao ?? "").trim()));
  }
  throw new Error("Lista experimental inválida.");
}

function readPreference() {
  try {
    return { visible: readExperimentalHome(localStorage), error: "" };
  } catch (error) {
    console.error("Falha ao ler preferência da home experimental:", error);
    return { visible: false, error: "Não foi possível ler a preferência da home experimental." };
  }
}

export function useExperimentalHome() {
  const [preference, setPreference] = useState(readPreference);

  useEffect(() => {
    const sync = (event) => {
      if (event.type === CHANGE_EVENT || event.key === EXPERIMENTAL_HOME_KEY || event.key === null) {
        setPreference(readPreference());
      }
    };
    window.addEventListener("storage", sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, []);

  const setVisible = (visible) => {
    try {
      localStorage.setItem(EXPERIMENTAL_HOME_KEY, visible ? "1" : "0");
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch (error) {
      console.error("Falha ao salvar preferência da home experimental:", error);
      setPreference((current) => ({ ...current, error: "Não foi possível salvar a preferência da home experimental." }));
    }
  };

  return { ...preference, setVisible };
}
