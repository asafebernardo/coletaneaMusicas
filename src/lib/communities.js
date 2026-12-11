import { useEffect, useMemo, useState } from "react";
import { fold, withNumbers } from "./songs.js";

export const COMMUNITY_EVENT = "coletanea-communities-changed";
export const DEFAULT_COMMUNITY_ID = "padrao";

const LIST_KEY = "coletanea-communities";
const ACTIVE_KEY = "coletanea-active-community";
const PACK_PREFIX = "coletanea-community-pack:";
const LOGO_PREFIX = "coletanea-community-logo:";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const DEFAULT_COMMUNITY = {
  id: DEFAULT_COMMUNITY_ID,
  nome: "Coletânea de Louvor",
  descricao: "Coletânea principal do aplicativo",
  origem: "catalogo",
  criadaEm: "",
  codigo: "LOUVOR",
};

const PHASES = {
  musicas: { start: 0, end: 33, label: "Baixando músicas" },
  letras: { start: 34, end: 66, label: "Baixando letras" },
  cifras: { start: 67, end: 100, label: "Baixando cifras" },
};

const META_LIMITS = {
  autor: 200,
  grupo: 200,
  album: 200,
  ano: 4,
  anoPrevia: 4,
  observacoes: 1000,
  capaNome: 180,
};

function storageOf(storage) {
  if (storage) return storage;
  if (typeof localStorage === "undefined") throw new Error("comunidade_indisponivel");
  return localStorage;
}

function emit() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(COMMUNITY_EVENT));
}

function packKey(id) {
  return `${PACK_PREFIX}${id}`;
}

function readCustom(storage) {
  try {
    const parsed = JSON.parse(storageOf(storage).getItem(LIST_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && typeof item.id === "string" && item.id && item.id !== DEFAULT_COMMUNITY_ID && item.nome);
  } catch {
    return [];
  }
}

function writeCustom(communities, storage) {
  storageOf(storage).setItem(LIST_KEY, JSON.stringify(communities));
}

function readPack(id, storage) {
  try {
    const raw = storageOf(storage).getItem(packKey(id));
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    return data;
  } catch {
    return null;
  }
}

function writePack(id, pack, storage) {
  try {
    storageOf(storage).setItem(packKey(id), JSON.stringify(pack));
  } catch (error) {
    if (error?.name === "QuotaExceededError" || error?.code === 22) {
      throw new Error("comunidade_cheia");
    }
    throw error;
  }
}

function lyricText(song) {
  return `${song?.letra ?? ""}\n${song?.refrao ?? ""}\n${song?.letraVozes ?? ""}`;
}

function chordText(song) {
  return [...(song?.cifraLetra ?? []), ...(song?.cifraRefrao ?? [])].join("\n");
}

export function countSongContent(songs) {
  const list = Array.isArray(songs) ? songs : [];
  return {
    musicas: list.length,
    letras: list.filter((song) => lyricText(song).trim()).length,
    cifras: list.filter((song) => chordText(song).trim()).length,
  };
}

function isCommunityCode(value) {
  return /^[A-Z0-9]{6}$/.test(String(value ?? ""));
}

function createCode(used) {
  const bytes = new Uint8Array(6);
  for (let attempt = 0; attempt < 30; attempt += 1) {
    if (globalThis.crypto?.getRandomValues) crypto.getRandomValues(bytes);
    else {
      for (let index = 0; index < bytes.length; index += 1) bytes[index] = Math.floor(Math.random() * 256);
    }
    const code = Array.from(bytes, (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join("");
    if (!used.has(code)) return code;
  }
  throw new Error("comunidade_invalida");
}

export function listCommunities(storage) {
  const custom = readCustom(storage);
  const used = new Set([DEFAULT_COMMUNITY.codigo]);
  let changed = false;
  const next = custom.map((community) => {
    let codigo = String(community.codigo ?? "").toUpperCase();
    if (!isCommunityCode(codigo) || used.has(codigo)) {
      codigo = createCode(used);
      changed = true;
    }
    used.add(codigo);
    if (codigo !== community.codigo) changed = true;
    return { ...community, codigo };
  });
  if (changed) writeCustom(next, storage);
  return [{ ...DEFAULT_COMMUNITY }, ...next];
}

export function parseCommunityCode(value) {
  const text = String(value ?? "").trim();
  const marked = text.match(/cantavi-comunidade:\s*([A-Za-z0-9]+)/i);
  if (marked) return marked[1].toUpperCase();
  try {
    const url = new URL(text);
    const queryCode = url.searchParams.get("comunidade") || url.searchParams.get("codigo");
    if (queryCode) return String(queryCode).toUpperCase().replace(/[^A-Z0-9]/g, "");
  } catch {
    /* o valor lido é o próprio código */
  }
  return text.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function communityQrValue(codigo) {
  return `cantavi-comunidade:${codigo}`;
}

function logoKey(id) {
  return `${LOGO_PREFIX}${id}`;
}

export function communityMarkSrc(id, storage) {
  const custom = readCommunityLogo(id, storage);
  if (custom) return custom;
  if (id !== DEFAULT_COMMUNITY_ID) return "";
  const base = (typeof import.meta !== "undefined" && import.meta.env?.BASE_URL) || "/";
  return `${base}logo-coletanea.jpeg`;
}

export function readCommunityLogo(id, storage) {
  if (!id) return "";
  try {
    const value = storageOf(storage).getItem(logoKey(id)) || "";
    return value.startsWith("data:image/") ? value : "";
  } catch {
    return "";
  }
}

export function writeCommunityLogo(id, dataUrl, storage) {
  if (!id) throw new Error("comunidade_invalida");
  const store = storageOf(storage);
  const value = String(dataUrl ?? "").trim();
  try {
    if (!value) {
      store.removeItem(logoKey(id));
    } else if (!/^data:image\/(?:jpeg|png|webp);/i.test(value) || value.length > 500000) {
      throw new Error("logo_invalida");
    } else {
      store.setItem(logoKey(id), value);
    }
  } catch (error) {
    if (error?.message === "logo_invalida" || error?.message === "comunidade_invalida") throw error;
    if (error?.name === "QuotaExceededError" || error?.code === 22) throw new Error("comunidade_cheia");
    throw error;
  }
  emit();
}

export function findCommunityByCode(value, storage) {
  const codigo = parseCommunityCode(value);
  if (!codigo) return null;
  return listCommunities(storage).find((community) => community.codigo === codigo) || null;
}

export function isBuiltInCommunity(community) {
  return !community || community.id === DEFAULT_COMMUNITY_ID;
}

export function useActiveCommunity() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener(COMMUNITY_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(COMMUNITY_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return useMemo(() => getActiveCommunity(), [tick]);
}

export function getActiveCommunity(storage) {
  const id = storageOf(storage).getItem(ACTIVE_KEY) || DEFAULT_COMMUNITY_ID;
  return listCommunities(storage).find((community) => community.id === id) || { ...DEFAULT_COMMUNITY };
}

export function communityStorageKey(baseKey, storage) {
  const id = getActiveCommunity(storage).id;
  return id === DEFAULT_COMMUNITY_ID ? baseKey : `${baseKey}:${id}`;
}

export function readCommunitySummary(id, storage) {
  const pack = readPack(id, storage);
  if (!pack?.ready) return null;
  return {
    ready: true,
    downloadedAt: pack.downloadedAt || "",
    inferred: Boolean(pack.inferred),
    counts: pack.counts || countSongContent(pack.songs),
  };
}

export function readCommunitySongs(id, storage) {
  const pack = readPack(id, storage);
  return Array.isArray(pack?.songs) ? pack.songs : [];
}

export function isCommunityReady(id, storage) {
  return Boolean(readPack(id, storage)?.ready);
}

function createId() {
  if (globalThis.crypto?.randomUUID) return `c-${crypto.randomUUID()}`;
  return `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createCommunity({ nome, descricao } = {}, storage) {
  const name = String(nome ?? "").replace(/\s+/g, " ").trim();
  const description = String(descricao ?? "").replace(/\s+/g, " ").trim();
  if (!name || name.length > 80) throw new Error("nome_invalido");
  if (description.length > 280) throw new Error("descricao_invalida");
  const communities = listCommunities(storage);
  if (communities.some((community) => fold(community.nome) === fold(name))) {
    throw new Error("comunidade_duplicada");
  }
  const community = {
    id: createId(),
    nome: name,
    descricao: description,
    origem: "local",
    criadaEm: new Date().toISOString(),
    codigo: createCode(new Set(communities.map((item) => item.codigo))),
  };
  writeCustom([...readCustom(storage), community], storage);
  writePack(community.id, { ready: false, songs: [], counts: countSongContent([]) }, storage);
  emit();
  return community;
}

function abortError() {
  const error = new Error("The operation was aborted");
  error.name = "AbortError";
  return error;
}

function throwIfAborted(signal) {
  if (signal?.aborted) throw abortError();
}

function delay(ms, signal) {
  if (!ms) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };
    if (signal?.aborted) onAbort();
    else signal?.addEventListener("abort", onAbort, { once: true });
  });
}

async function sweepPhase(songs, phase, onProgress, signal, minPhaseMs, readText) {
  throwIfAborted(signal);
  const { start, end, label } = PHASES[phase];
  const began = Date.now();
  onProgress?.({ phase, progress: start, label });
  if (!songs.length) {
    onProgress?.({ phase, progress: end, label });
  } else {
    const step = Math.max(1, Math.ceil(songs.length / 24));
    for (let index = 0; index < songs.length; index += 1) {
      throwIfAborted(signal);
      readText(songs[index]);
      if (index === songs.length - 1 || index % step === 0) {
        const progress = start + Math.round(((index + 1) / songs.length) * (end - start));
        onProgress?.({ phase, progress, label });
      }
    }
  }
  await delay(Math.max(0, minPhaseMs - (Date.now() - began)), signal);
  onProgress?.({ phase, progress: end, label });
}

export async function downloadCommunity(community, {
  loadSongs,
  onProgress,
  signal,
  storage,
  minPhaseMs = 220,
} = {}) {
  if (!community?.id || typeof loadSongs !== "function") throw new Error("comunidade_invalida");
  throwIfAborted(signal);
  const downloadStarted = Date.now();
  onProgress?.({ phase: "musicas", progress: 0, label: PHASES.musicas.label });
  const songs = await loadSongs((ratio) => {
    const progress = Math.max(0, Math.min(PHASES.musicas.end, Math.round(Number(ratio) * PHASES.musicas.end)));
    onProgress?.({ phase: "musicas", progress, label: PHASES.musicas.label });
  });
  throwIfAborted(signal);
  if (!Array.isArray(songs)) throw new Error("catalogo_invalido");
  onProgress?.({ phase: "musicas", progress: PHASES.musicas.end, label: PHASES.musicas.label });
  await delay(Math.max(0, minPhaseMs - (Date.now() - downloadStarted)), signal);
  await sweepPhase(songs, "letras", onProgress, signal, minPhaseMs, lyricText);
  await sweepPhase(songs, "cifras", onProgress, signal, minPhaseMs, chordText);
  throwIfAborted(signal);
  const counts = countSongContent(songs);
  const downloadedAt = new Date().toISOString();
  const pack = {
    ready: true,
    inferred: false,
    downloadedAt,
    counts,
    ...(community.origem === "local" ? { songs: songs.map(({ numero, ...song }) => song) } : {}),
  };
  writePack(community.id, pack, storage);
  onProgress?.({ phase: "cifras", progress: 100, label: PHASES.cifras.label });
  return { songs, counts, downloadedAt };
}

export function activateCommunity(id, storage) {
  const known = listCommunities(storage).find((community) => community.id === id);
  if (!known) throw new Error("comunidade_invalida");
  if (!readPack(id, storage)?.ready) throw new Error("comunidade_nao_baixada");
  storageOf(storage).setItem(ACTIVE_KEY, id);
  emit();
  return known;
}

export function rememberOpenCatalog(songs, storage) {
  const active = getActiveCommunity(storage);
  if (active.origem !== "catalogo" || readPack(active.id, storage)?.ready) return false;
  const counts = countSongContent(songs);
  writePack(active.id, {
    ready: true,
    inferred: true,
    downloadedAt: new Date().toISOString(),
    counts,
  }, storage);
  return true;
}

function metaFrom(input) {
  const meta = {};
  for (const [key, max] of Object.entries(META_LIMITS)) {
    const text = String(input?.[key] ?? "").replace(/\s+/g, " ").trim();
    if (text.length > max) throw new Error("dados_invalidos");
    meta[key] = text;
  }
  return meta;
}

function songRecord(input, id, previous = {}) {
  if (input?.audioDataUrl || input?.capaDataUrl) throw new Error("midia_comunidade");
  const titulo = String(input?.titulo ?? "").trim();
  if (!titulo || titulo.length > 200) throw new Error("titulo_invalido");
  const letra = String(input?.letra ?? "").trim();
  if (!letra) throw new Error("letra_invalida");
  const meta = metaFrom(input);
  const removeAudio = Boolean(input?.removeAudio);
  const removeCapa = Boolean(input?.removeCapa);
  if (removeCapa) meta.capaNome = "";
  return {
    id,
    titulo,
    ...meta,
    letra,
    refrao: String(input?.refrao ?? ""),
    cronologica: Boolean(input?.cronologica),
    refraoPrimeiro: Boolean(input?.refraoPrimeiro),
    somenteVozes: Boolean(input?.somenteVozes),
    vozesLetra: input?.vozesLetra ?? [],
    vozesRefrao: input?.vozesRefrao ?? [],
    letraVozes: String(input?.letraVozes ?? ""),
    vozesArranjo: input?.vozesArranjo ?? [],
    cifraLetra: input?.cifraLetra ?? [],
    cifraRefrao: input?.cifraRefrao ?? [],
    vozesTextoLetra: String(input?.vozesTextoLetra ?? ""),
    vozesMarcasLetra: input?.vozesMarcasLetra ?? [],
    vozesTextoRefrao: String(input?.vozesTextoRefrao ?? ""),
    vozesMarcasRefrao: input?.vozesMarcasRefrao ?? [],
    audioArquivo: removeAudio ? "" : String(previous.audioArquivo ?? ""),
    audioNome: removeAudio ? "" : String(previous.audioNome ?? ""),
    capaArquivo: removeCapa ? "" : String(previous.capaArquivo ?? ""),
  };
}

function requireLocalPack(storage) {
  const active = getActiveCommunity(storage);
  if (active.origem !== "local") throw new Error("comunidade_catalogo");
  const pack = readPack(active.id, storage);
  if (!pack?.ready) throw new Error("comunidade_nao_baixada");
  return { active, pack, songs: Array.isArray(pack.songs) ? pack.songs : [] };
}

function saveLocalSongs(active, pack, songs, storage) {
  writePack(active.id, {
    ...pack,
    ready: true,
    songs,
    counts: countSongContent(songs),
  }, storage);
  emit();
  return withNumbers(songs);
}

export function createCommunitySong(input, storage) {
  const { active, pack, songs } = requireLocalPack(storage);
  const id = songs.reduce((max, song) => Math.max(max, Number(song.id) || 0), 0) + 1;
  const song = songRecord(input, id);
  const next = [...songs, song];
  return saveLocalSongs(active, pack, next, storage).find((item) => item.id === id);
}

export function updateCommunitySong(id, input, storage) {
  const { active, pack, songs } = requireLocalPack(storage);
  const index = songs.findIndex((song) => Number(song.id) === Number(id));
  if (index === -1) throw new Error("nao_encontrada");
  const next = songs.slice();
  next[index] = songRecord(input, songs[index].id, songs[index]);
  return saveLocalSongs(active, pack, next, storage).find((item) => Number(item.id) === Number(id));
}

export function writeCommunityCatalog(id, songs, storage) {
  const community = listCommunities(storage).find((item) => item.id === id);
  if (!community || community.origem !== "local") return false;
  const pack = readPack(id, storage);
  if (!pack?.ready) return false;
  const stored = (Array.isArray(songs) ? songs : []).map(({ numero, ...song }) => song);
  writePack(id, { ...pack, ready: true, songs: stored, counts: countSongContent(stored) }, storage);
  emit();
  return true;
}

export function deleteCommunitySong(id, storage) {
  const { active, pack, songs } = requireLocalPack(storage);
  const next = songs.filter((song) => Number(song.id) !== Number(id));
  if (next.length === songs.length) throw new Error("nao_encontrada");
  saveLocalSongs(active, pack, next, storage);
}

export function messageForCommunityError(error) {
  switch (error?.message) {
    case "nome_invalido":
      return "Informe o nome da comunidade (até 80 caracteres).";
    case "descricao_invalida":
      return "A descrição deve ter até 280 caracteres.";
    case "comunidade_duplicada":
      return "Já existe uma comunidade com este nome.";
    case "comunidade_cheia":
      return "Não há espaço neste dispositivo para salvar a comunidade.";
    case "comunidade_nao_baixada":
      return "A comunidade só abre depois do download das músicas, letras e cifras.";
    default:
      return "Não foi possível salvar a comunidade.";
  }
}
