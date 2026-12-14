import { fetchPublishedCatalog } from "@/api/communitiesApi.js";
import { adminAuthHeaders } from "@/lib/adminAuth.js";
import { getApiPrefix, isDynamicCatalogEnabled } from "@/lib/apiBase.js";
import { canManageSongs, withNumbers } from "@/lib/songs.js";
import { createCatalogStore } from "@/lib/catalogStore.js";
import { DEFAULT_COMMUNITY_ID } from "@/lib/communities.js";
import {
  getActiveCommunity,
  isCommunityReady,
  readCommunitySongs,
} from "@/lib/communities.js";
import {
  applyCommunityRelease,
  communityAudioEnabled,
  readAppliedCommunitySongs,
  readCommunityRelease,
  readEditableSongs,
  stageCommunityEdit,
} from "@/lib/communityVersions.js";
import { useEffect, useSyncExternalStore } from "react";

/**
 * Cliente da API local com fallback estático para GitHub Pages.
 * O número é a posição alfabética do título.
 * Não há chamada ao site ICER.
 */

const basePrefix = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
const apiPrefix = getApiPrefix();

export function getAudioUrl(audioArquivo) {
  const safe = String(audioArquivo ?? "").trim();
  if (!safe) return "";
  try {
    if (!communityAudioEnabled(getActiveCommunity().id)) return "";
  } catch {
    /* sem armazenamento, a prévia continua disponível */
  }
  const mediaPrefix = isDynamicCatalogEnabled() ? apiPrefix : basePrefix;
  return `${mediaPrefix}/data/audios/${encodeURIComponent(safe)}`;
}

export function getCoverUrl(capaArquivo) {
  const safe = String(capaArquivo ?? "").trim();
  if (!safe) return "";
  const mediaPrefix = isDynamicCatalogEnabled() ? apiPrefix : basePrefix;
  return `${mediaPrefix}/data/capas/${encodeURIComponent(safe)}`;
}

async function readStaticCatalog() {
  const response = await fetch(`${basePrefix}/data/songs.json`);
  if (!response.ok) {
    throw new Error("erro_interno");
  }
  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("erro_interno");
  }
  return withNumbers(data);
}

async function readCachedCatalog() {
  if (getActiveCommunity().origem === "local") return null;
  if (canManageSongs() || !("caches" in window)) return null;
  const url = new URL(`${basePrefix}/data/songs.json`, window.location.origin).href;
  const response = await caches.match(url, { ignoreVary: true });
  if (!response) return null;
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error("Catálogo offline inválido");
  return data;
}

const catalogStore = createCatalogStore({
  loadCached: readCachedCatalog,
  loadFresh: listSongs,
  normalize: (songs) => {
    if (!Array.isArray(songs)) throw new Error("Catálogo inválido");
    return withNumbers(songs);
  },
  messageForError: messageForSongError,
});

export function initSongCatalog() {
  const active = getActiveCommunity();
  const release = readCommunityRelease(active.id);
  if (release.pendente && release.atualizacao === "automatica") {
    try {
      applyCommunityRelease(active.id);
    } catch (error) {
      console.error("Falha ao aplicar a versão da comunidade:", error);
    }
  }
  catalogStore.ensureLoaded();
  window.addEventListener("online", catalogStore.refresh);
}

export function reloadSongCatalog() {
  return catalogStore.refresh();
}

export function useSongCatalog() {
  const snapshot = useSyncExternalStore(
    catalogStore.subscribe,
    catalogStore.getSnapshot,
    catalogStore.getSnapshot,
  );
  useEffect(() => {
    catalogStore.ensureLoaded();
  }, []);
  return snapshot;
}

export async function request(path, options = {}) {
  const response = await fetch(`${basePrefix}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    const error = new Error("api_indisponivel");
    error.status = response.status;
    throw error;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "erro_interno");
    error.status = response.status;
    throw error;
  }
  return data;
}

async function getStaticSong(id) {
  const songs = await readStaticCatalog();
  const found = songs.find((song) => Number(song.id) === Number(id));
  if (!found) {
    const notFound = new Error("nao_encontrada");
    notFound.status = 404;
    throw notFound;
  }
  return found;
}

export function applySongCatalog(songs) {
  catalogStore.replaceSongs(songs);
}

export async function loadCommunitySource(community, { signal, onBytes } = {}) {
  if (community?.origem === "local") {
    onBytes?.(1);
    return readCommunitySongs(community?.id);
  }
  if (community?.origem === "servidor") {
    onBytes?.(0.15);
    const payload = await fetchPublishedCatalog(community.id, { signal });
    onBytes?.(1);
    return payload.songs;
  }
  if (canManageSongs()) {
    try {
      onBytes?.(0.08);
      const songs = await request("/api/songs", { signal });
      onBytes?.(1);
      return songs;
    } catch (error) {
      if (error?.name === "AbortError") throw error;
    }
  }
  return fetchStaticCatalog(signal, onBytes);
}

async function fetchStaticCatalog(signal, onBytes) {
  const response = await fetch(`${basePrefix}/data/songs.json`, { signal });
  if (!response.ok) throw new Error("erro_interno");
  if (!response.body) {
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("erro_interno");
    onBytes?.(1);
    return data;
  }
  const total = Number(response.headers.get("content-length")) || 0;
  const reader = response.body.getReader();
  const chunks = [];
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.byteLength;
    onBytes?.(total > 0 ? Math.min(1, received / total) : 0.5);
  }
  onBytes?.(1);
  const bytes = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const data = JSON.parse(new TextDecoder().decode(bytes));
  if (!Array.isArray(data)) throw new Error("erro_interno");
  return data;
}

function localCatalogSongs() {
  const active = getActiveCommunity();
  if (!isCommunityReady(active.id)) throw new Error("comunidade_nao_baixada");
  return readCommunitySongs(active.id);
}

async function readRemotePublishedCatalog(communityId) {
  const payload = await fetchPublishedCatalog(communityId);
  return payload.songs;
}

async function sourceSongs(active) {
  // A comunidade no servidor aplica as permissões do convite ao catálogo retornado.
  if (active.origem === "servidor") return readRemotePublishedCatalog(active.id);
  const applied = readAppliedCommunitySongs(active.id);
  if (applied) return applied;
  if (active.origem === "local") return localCatalogSongs();
  if (isDynamicCatalogEnabled() && !canManageSongs()) {
    return readRemotePublishedCatalog(active.id);
  }
  if (!canManageSongs()) return readStaticCatalog();
  try {
    return await request("/api/songs");
  } catch {
    return readStaticCatalog();
  }
}

async function songsForEdit(active) {
  const editable = readEditableSongs(active.id);
  if (editable) return editable;
  if (active.origem === "local") return localCatalogSongs();
  if (active.origem === "servidor") return readRemotePublishedCatalog(active.id);
  if (isDynamicCatalogEnabled() && !canManageSongs()) {
    return readRemotePublishedCatalog(active.id);
  }
  if (!canManageSongs()) return readStaticCatalog();
  try {
    return await request("/api/songs");
  } catch {
    return readStaticCatalog();
  }
}

function hasMedia(song) {
  return Boolean(song?.audioDataUrl || song?.capaDataUrl || song?.removeAudio || song?.removeCapa);
}

export async function listSongs() {
  return sourceSongs(getActiveCommunity());
}

export async function getSong(id) {
  const cached = catalogStore.getSnapshot();
  if (cached.status === "ready") {
    const song = cached.songs.find((item) => Number(item.id) === Number(id));
    if (song) return song;
  }
  if (!canManageSongs()) {
    return getStaticSong(id);
  }
  try {
    return await request(`/api/songs/${id}`);
  } catch (err) {
    if (err?.status === 404 && err?.message === "nao_encontrada") {
      throw err;
    }
    return getStaticSong(id);
  }
}

export async function createSong(song) {
  const active = getActiveCommunity();
  const fallback = await songsForEdit(active);
  let payload = song;
  if (active.origem !== "local" && hasMedia(song)) {
    payload = await request("/api/songs", {
      method: "POST",
      body: JSON.stringify(song),
    });
  }
  return stageCommunityEdit(active.id, {
    fallbackSongs: fallback,
    tipo: "criada",
    song: payload,
  });
}

export function listCategories() {
  return request("/api/categories");
}

export async function createCategory(category) {
  const result = await request("/api/categories", {
    method: "POST",
    body: JSON.stringify(category),
  });
  return result.categories;
}

export async function updateSong(id, song) {
  const active = getActiveCommunity();
  const fallback = await songsForEdit(active);
  let payload = { ...song, id: Number(id) };
  if (active.origem !== "local" && hasMedia(song)) {
    payload = await request(`/api/songs/${id}`, {
      method: "PUT",
      body: JSON.stringify(song),
    });
  }
  return stageCommunityEdit(active.id, {
    fallbackSongs: fallback,
    tipo: "alterada",
    song: { ...payload, id: Number(id) },
  });
}

export async function deleteSong(id) {
  const active = getActiveCommunity();
  const fallback = await songsForEdit(active);
  const current = fallback.find((item) => Number(item.id) === Number(id));
  stageCommunityEdit(active.id, {
    fallbackSongs: fallback,
    tipo: "removida",
    song: current || { id: Number(id), titulo: "" },
  });
  return null;
}

export function messageForSongError(error) {
  switch (error?.message) {
    case "titulo_invalido":
      return "Informe o título (até 200 caracteres).";
    case "letra_invalida":
      return "Informe a letra da música.";
    case "dados_invalidos":
      return "Confira os dados da música (o ano deve ter até 4 dígitos).";
    case "audio_invalido":
      return "Arquivo de áudio inválido.";
    case "capa_invalida":
      return "Arquivo de capa inválido.";
    case "nao_encontrada":
      return "Não encontrado.";
    case "midia_comunidade":
      return "Nesta comunidade, salve a letra e a cifra. Áudio e capa ficam na coletânea principal.";
    case "comunidade_nao_baixada":
      return "Abra a comunidade depois que as músicas, letras e cifras terminarem de baixar.";
    case "comunidade_cheia":
      return "Não há espaço neste dispositivo para salvar a comunidade.";
    case "versao_cheia":
      return "Não há espaço neste dispositivo para guardar a alteração da comunidade.";
    default:
      return "Não foi possível concluir esta ação.";
  }
}
