import { canManageSongs, withNumbers } from "@/lib/songs.js";
import { createCatalogStore } from "@/lib/catalogStore.js";
import { useEffect, useSyncExternalStore } from "react";

/**
 * Cliente da API local com fallback estático para GitHub Pages.
 * O número é a posição alfabética do título.
 * Não há chamada ao site ICER.
 */

const basePrefix = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");

export function getAudioUrl(audioArquivo) {
  const safe = String(audioArquivo ?? "").trim();
  if (!safe) return "";
  return `${basePrefix}/data/audios/${encodeURIComponent(safe)}`;
}

export function getCoverUrl(capaArquivo) {
  const safe = String(capaArquivo ?? "").trim();
  if (!safe) return "";
  return `${basePrefix}/data/capas/${encodeURIComponent(safe)}`;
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
  catalogStore.ensureLoaded();
  window.addEventListener("online", catalogStore.refresh);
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

export async function listSongs() {
  if (!canManageSongs()) {
    return readStaticCatalog();
  }
  try {
    return await request("/api/songs");
  } catch {
    return readStaticCatalog();
  }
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
  const created = await request("/api/songs", {
    method: "POST",
    body: JSON.stringify(song),
  });
  catalogStore.updateSongs((songs) => [...songs, created]);
  return created;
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
  const updated = await request(`/api/songs/${id}`, {
    method: "PUT",
    body: JSON.stringify(song),
  });
  catalogStore.updateSongs((songs) => [
    ...songs.filter((item) => Number(item.id) !== Number(id)),
    updated,
  ]);
  return updated;
}

export async function deleteSong(id) {
  const result = await request(`/api/songs/${id}`, { method: "DELETE" });
  catalogStore.updateSongs((songs) => songs.filter((item) => Number(item.id) !== Number(id)));
  return result;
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
    default:
      return "Não foi possível concluir esta ação.";
  }
}
