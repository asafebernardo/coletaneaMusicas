import { getActiveCommunity, isBuiltInCommunity, listCommunities, writeCommunityCatalog } from "./communities.js";

export const COMMUNITY_VERSION_EVENT = "coletanea-community-version-changed";

const PREFIX = "coletanea-community-version:";

const FIELD_LABELS = [
  ["titulo", "Título"],
  ["autor", "Autor"],
  ["grupo", "Banda"],
  ["album", "Álbum"],
  ["ano", "Ano"],
  ["anoPrevia", "Ano da prévia"],
  ["observacoes", "Observações"],
  ["letra", "Letra"],
  ["refrao", "Refrão"],
  ["cifraLetra", "Cifra"],
  ["cifraRefrao", "Cifra"],
  ["vozesTextoLetra", "Vozes"],
  ["vozesTextoRefrao", "Vozes"],
  ["vozesMarcasLetra", "Vozes"],
  ["vozesMarcasRefrao", "Vozes"],
  ["letraVozes", "Vozes"],
  ["vozesArranjo", "Vozes"],
  ["somenteVozes", "Vozes"],
  ["cronologica", "Cronologia"],
  ["refraoPrimeiro", "Cronologia"],
  ["audioArquivo", "Prévia de áudio"],
  ["audioNome", "Prévia de áudio"],
  ["capaArquivo", "Capa"],
  ["capaNome", "Capa"],
];

function storageOf(storage) {
  if (storage) return storage;
  if (typeof localStorage === "undefined") throw new Error("versao_indisponivel");
  return localStorage;
}

function emit() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(COMMUNITY_VERSION_EVENT));
}

function emptyState() {
  return {
    incluirAudio: true,
    compartilhamentoHabilitado: false,
    atualizacao: "manual",
    aplicada: "",
    origem: null,
    publicado: null,
    aplicado: null,
    rascunho: { notas: "", musicas: null, alteracoes: [] },
    versoes: [],
  };
}

function read(id, storage) {
  try {
    const parsed = JSON.parse(storageOf(storage).getItem(`${PREFIX}${id}`) || "null");
    if (!parsed || typeof parsed !== "object") return emptyState();
    return {
      ...emptyState(),
      ...parsed,
      rascunho: {
        notas: String(parsed.rascunho?.notas ?? ""),
        musicas: Array.isArray(parsed.rascunho?.musicas) ? parsed.rascunho.musicas : null,
        alteracoes: Array.isArray(parsed.rascunho?.alteracoes) ? parsed.rascunho.alteracoes : [],
      },
      versoes: Array.isArray(parsed.versoes) ? parsed.versoes : [],
    };
  } catch {
    return emptyState();
  }
}

function write(id, state, storage) {
  try {
    storageOf(storage).setItem(`${PREFIX}${id}`, JSON.stringify(state));
  } catch (error) {
    if (error?.name === "QuotaExceededError" || error?.code === 22) throw new Error("versao_cheia");
    throw error;
  }
  emit();
}

function cloneSongs(songs) {
  return (Array.isArray(songs) ? songs : []).map(storedSong);
}

function storedSong(song) {
  if (!song) return null;
  const copy = { ...song };
  if (copy.removeAudio) {
    copy.audioArquivo = "";
    copy.audioNome = "";
  }
  if (copy.removeCapa) {
    copy.capaArquivo = "";
    copy.capaNome = "";
  }
  delete copy.numero;
  delete copy.audioDataUrl;
  delete copy.capaDataUrl;
  delete copy.removeAudio;
  delete copy.removeCapa;
  return copy;
}

function sameValue(left, right) {
  return JSON.stringify(left ?? "") === JSON.stringify(right ?? "");
}

function changeDetails(tipo, previous, next) {
  if (tipo === "criada") return ["Música incluída"];
  if (tipo === "removida") return ["Música removida"];
  const labels = [];
  for (const [field, label] of FIELD_LABELS) {
    if (!sameValue(previous?.[field], next?.[field]) && !labels.includes(label)) labels.push(label);
  }
  return labels.length ? labels : ["Conteúdo"];
}

function nextSongId(songs) {
  return songs.reduce((max, song) => Math.max(max, Number(song.id) || 0), 0) + 1;
}

function nextVersion(versoes) {
  const last = versoes.at(-1)?.versao;
  const parts = String(last ?? "").split(".").map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isInteger(part) || part < 0)) return "1.0.0";
  return `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
}

function applyChange(songs, change) {
  const id = Number(change.musicaId);
  if (change.tipo === "removida" || !change.song) {
    return songs.filter((song) => Number(song.id) !== id);
  }
  const index = songs.findIndex((song) => Number(song.id) === id);
  if (index === -1) return [...songs, storedSong(change.song)];
  const next = songs.slice();
  next[index] = storedSong(change.song);
  return next;
}

function project(songs, includeAudio) {
  if (includeAudio) return songs;
  return songs.map((song) => ({ ...song, audioArquivo: "", audioNome: "" }));
}

function activeId(id, storage) {
  return id || getActiveCommunity(storage).id;
}

export function communityAudioEnabled(id, storage) {
  return read(activeId(id, storage), storage).incluirAudio !== false;
}

export function projectCommunitySongs(id, songs, storage) {
  return project(Array.isArray(songs) ? songs : [], communityAudioEnabled(id, storage));
}

export function readEditableSongs(id, storage) {
  const state = read(activeId(id, storage), storage);
  if (Array.isArray(state.rascunho.musicas)) return state.rascunho.musicas;
  if (Array.isArray(state.aplicado)) return state.aplicado;
  if (Array.isArray(state.publicado)) return state.publicado;
  return null;
}

export function readDraftSong(id, songId, storage) {
  const songs = read(activeId(id, storage), storage).rascunho.musicas;
  if (!Array.isArray(songs)) return null;
  return songs.find((song) => Number(song.id) === Number(songId)) || null;
}

export function readAppliedCommunitySongs(id, storage) {
  const state = read(activeId(id, storage), storage);
  if (!Array.isArray(state.aplicado)) return null;
  return state.aplicado;
}

function publicChange(change) {
  return {
    id: change.id,
    tipo: change.tipo,
    musicaId: change.musicaId,
    titulo: change.titulo,
    detalhes: change.detalhes || [],
    em: change.em,
    publicar: change.publicar !== false,
  };
}

export function readCommunityRelease(id, storage) {
  const state = read(activeId(id, storage), storage);
  const latest = state.versoes.at(-1) || null;
  return {
    incluirAudio: state.incluirAudio !== false,
    compartilhamentoHabilitado: Boolean(state.compartilhamentoHabilitado),
    atualizacao: state.atualizacao === "automatica" ? "automatica" : "manual",
    aplicada: state.aplicada || "",
    versaoAtual: latest?.versao || "",
    pendente: Boolean(latest && latest.versao !== state.aplicada),
    notas: state.rascunho.notas,
    alteracoes: state.rascunho.alteracoes.map(publicChange),
    versoes: state.versoes.map((version) => ({
      versao: version.versao,
      notas: version.notas || "",
      publicadaEm: version.publicadaEm || "",
      incluiAudio: version.incluiAudio !== false,
      alteracoes: Array.isArray(version.alteracoes) ? version.alteracoes : [],
    })),
  };
}

export function setCommunityAudioDownloads(id, enabled, storage) {
  const communityId = activeId(id, storage);
  const state = read(communityId, storage);
  state.incluirAudio = Boolean(enabled);
  write(communityId, state, storage);
  return null;
}

export function setCommunitySharingEnabled(id, enabled, storage) {
  const communityId = activeId(id, storage);
  const state = read(communityId, storage);
  state.compartilhamentoHabilitado = Boolean(enabled);
  write(communityId, state, storage);
  return null;
}

/** Código e QR Code visíveis na coletânea principal ou quando o admin liberar. */
export function isCommunitySharingVisible(community, _release, storage) {
  if (!community) return false;
  if (isBuiltInCommunity(community)) return true;
  return Boolean(read(community.id, storage).compartilhamentoHabilitado);
}

export function setCommunityUpdateMode(id, mode, storage) {
  const communityId = activeId(id, storage);
  const state = read(communityId, storage);
  state.atualizacao = mode === "automatica" ? "automatica" : "manual";
  write(communityId, state, storage);
  const latest = state.versoes.at(-1);
  if (state.atualizacao === "automatica" && latest && state.aplicada !== latest.versao) {
    return applyCommunityRelease(communityId, storage);
  }
  return null;
}

export function setCommunityDraftNotes(id, notas, storage) {
  const text = String(notas ?? "");
  if (text.length > 2000) throw new Error("notas_invalidas");
  const communityId = activeId(id, storage);
  const state = read(communityId, storage);
  state.rascunho.notas = text;
  write(communityId, state, storage);
}

export function setCommunityChangePublished(id, changeId, publicar, storage) {
  const communityId = activeId(id, storage);
  const state = read(communityId, storage);
  const change = state.rascunho.alteracoes.find((item) => item.id === changeId);
  if (!change) return;
  change.publicar = Boolean(publicar);
  write(communityId, state, storage);
}

export function stageCommunityEdit(id, { fallbackSongs, tipo, song }, storage) {
  const communityId = activeId(id, storage);
  const state = read(communityId, storage);
  const fallback = cloneSongs(fallbackSongs);
  if (!state.publicado && !state.origem && !state.rascunho.musicas) state.origem = fallback;
  const working = state.rascunho.musicas || cloneSongs(state.publicado || state.origem || fallback);
  let saved = null;
  let previous = null;
  let nextSongs = working;
  if (tipo === "criada") {
    const titulo = String(song?.titulo ?? "").trim();
    const letra = String(song?.letra ?? "").trim();
    if (!titulo) throw new Error("titulo_invalido");
    if (!letra) throw new Error("letra_invalida");
    saved = storedSong({ ...song, id: nextSongId(working), titulo, letra });
    nextSongs = [...working, saved];
  } else if (tipo === "removida") {
    previous = working.find((item) => Number(item.id) === Number(song?.id));
    if (!previous) throw new Error("nao_encontrada");
    saved = previous;
    nextSongs = working.filter((item) => Number(item.id) !== Number(previous.id));
  } else {
    previous = working.find((item) => Number(item.id) === Number(song?.id));
    if (!previous) throw new Error("nao_encontrada");
    const titulo = String(song?.titulo ?? previous.titulo ?? "").trim();
    const letra = String(song?.letra ?? "").trim();
    if (!titulo) throw new Error("titulo_invalido");
    if (!letra) throw new Error("letra_invalida");
    saved = storedSong({ ...previous, ...song, id: previous.id, titulo, letra });
    nextSongs = working.map((item) => (Number(item.id) === Number(previous.id) ? saved : item));
  }
  const changeId = `a-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  state.rascunho.musicas = nextSongs;
  state.rascunho.alteracoes.push({
    id: changeId,
    tipo,
    musicaId: saved.id,
    titulo: saved.titulo,
    detalhes: changeDetails(tipo, previous, tipo === "removida" ? null : saved),
    em: new Date().toISOString(),
    publicar: true,
    song: tipo === "removida" ? null : saved,
  });
  write(communityId, state, storage);
  return saved;
}

function commitApplied(id, songs, storage) {
  const community = listCommunities(storage).find((item) => item.id === id);
  if (community?.origem === "local") writeCommunityCatalog(id, songs, storage);
}

export function publishCommunityVersion(id, storage) {
  const communityId = activeId(id, storage);
  const state = read(communityId, storage);
  const selectedIds = new Set(
    state.rascunho.alteracoes.filter((change) => change.publicar !== false).map((change) => Number(change.musicaId)),
  );
  if (!selectedIds.size) throw new Error("rascunho_vazio");
  const base = cloneSongs(state.publicado || state.origem || []);
  const draft = state.rascunho.musicas || base;
  const publishedSongs = base
    .map((song) => {
      if (!selectedIds.has(Number(song.id))) return song;
      return draft.find((item) => Number(item.id) === Number(song.id)) || null;
    })
    .filter(Boolean);
  for (const song of draft) {
    if (!base.some((item) => Number(item.id) === Number(song.id)) && selectedIds.has(Number(song.id))) {
      publishedSongs.push(song);
    }
  }
  const kept = state.rascunho.alteracoes.filter((change) => !selectedIds.has(Number(change.musicaId)));
  let draftSongs = null;
  if (kept.length) {
    draftSongs = cloneSongs(publishedSongs);
    for (const change of kept) draftSongs = applyChange(draftSongs, change);
  }
  const versao = state.versoes.length ? nextVersion(state.versoes) : "1.0.0";
  const notas = state.rascunho.notas.trim();
  state.versoes.push({
    versao,
    notas,
    publicadaEm: new Date().toISOString(),
    incluiAudio: state.incluirAudio !== false,
    alteracoes: state.rascunho.alteracoes
      .filter((change) => selectedIds.has(Number(change.musicaId)))
      .map((change) => ({ tipo: change.tipo, titulo: change.titulo, detalhes: change.detalhes })),
  });
  state.publicado = publishedSongs;
  state.origem = null;
  state.rascunho.musicas = draftSongs;
  state.rascunho.alteracoes = kept;
  state.rascunho.notas = kept.length ? state.rascunho.notas : "";
  const applied = state.atualizacao === "automatica";
  if (applied) {
    state.aplicada = versao;
    state.aplicado = publishedSongs;
    commitApplied(communityId, publishedSongs, storage);
  }
  write(communityId, state, storage);
  return {
    versao,
    applied,
    incluiAudio: state.incluirAudio !== false,
    songs: applied ? publishedSongs : null,
  };
}

export function applyCommunityRelease(id, storage) {
  const communityId = activeId(id, storage);
  const state = read(communityId, storage);
  const latest = state.versoes.at(-1);
  if (!latest || !Array.isArray(state.publicado)) throw new Error("versao_inexistente");
  if (state.aplicada === latest.versao && Array.isArray(state.aplicado)) {
    return {
      versao: latest.versao,
      incluiAudio: state.incluirAudio !== false,
      songs: state.aplicado,
      already: true,
    };
  }
  state.aplicada = latest.versao;
  state.aplicado = state.publicado;
  const songs = state.publicado;
  commitApplied(communityId, songs, storage);
  write(communityId, state, storage);
  return { versao: latest.versao, incluiAudio: state.incluirAudio !== false, songs, already: false };
}

export function messageForCommunityVersionError(error) {
  switch (error?.message) {
    case "rascunho_vazio":
      return "Marque ao menos uma alteração para gerar a versão.";
    case "notas_invalidas":
      return "A nota da versão deve ter até 2000 caracteres.";
    case "versao_inexistente":
      return "Esta comunidade ainda não tem uma versão publicada.";
    case "versao_cheia":
      return "Não há espaço neste dispositivo para guardar a versão da comunidade.";
    case "titulo_invalido":
      return "Informe o título (até 200 caracteres).";
    case "letra_invalida":
      return "Informe a letra da música.";
    case "nao_encontrada":
      return "Não encontrado.";
    default:
      return "Não foi possível atualizar a versão da comunidade.";
  }
}

const PADRAO_ID = "padrao";

/** Músicas criadas ou editadas na coletânea principal antes de existir comunidade local. */
export function collectLegacyPersonalSongsFromPadrao(storage) {
  const state = read(PADRAO_ID, storage);
  const songs = new Map();
  for (const change of state.rascunho.alteracoes) {
    if (change.tipo === "removida") continue;
    if (change.song) songs.set(Number(change.song.id), storedSong(change.song));
  }
  const origemIds = new Set(
    (Array.isArray(state.origem) ? state.origem : []).map((song) => Number(song.id)),
  );
  if (Array.isArray(state.rascunho.musicas)) {
    for (const song of state.rascunho.musicas) {
      if (!origemIds.has(Number(song.id))) {
        songs.set(Number(song.id), storedSong(song));
      }
    }
  }
  if (songs.size === 0 && Array.isArray(state.aplicado) && Array.isArray(state.origem)) {
    const origemById = new Map(state.origem.map((song) => [Number(song.id), song]));
    for (const song of state.aplicado) {
      const base = origemById.get(Number(song.id));
      if (!base || !sameValue(storedSong(base), storedSong(song))) {
        songs.set(Number(song.id), storedSong(song));
      }
    }
  }
  return [...songs.values()];
}

/** Move preferências e rascunho da coletânea principal para a primeira comunidade do usuário. */
export function absorbPadraoPersonalStateIntoCommunity(newCommunityId, storage) {
  const store = storageOf(storage);
  const padraoState = read(PADRAO_ID, storage);
  const nextState = {
    ...emptyState(),
    incluirAudio: padraoState.incluirAudio,
    compartilhamentoHabilitado: padraoState.compartilhamentoHabilitado,
    atualizacao: padraoState.atualizacao,
  };
  write(newCommunityId, nextState, storage);
  store.setItem(`${PREFIX}${PADRAO_ID}`, JSON.stringify(emptyState()));

  const scopedKeys = [
    "coletanea-song-themes",
    "coletanea-standard-themes",
    "coletanea-favorites",
  ];
  for (const base of scopedKeys) {
    const fromKey = base;
    const toKey = `${base}:${newCommunityId}`;
    const value = store.getItem(fromKey);
    if (value == null) continue;
    if (!store.getItem(toKey)) store.setItem(toKey, value);
    store.removeItem(fromKey);
  }
}
