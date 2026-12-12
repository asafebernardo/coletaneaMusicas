import assert from "node:assert/strict";
import test from "node:test";
import {
  applyCommunityRelease,
  communityAudioEnabled,
  projectCommunitySongs,
  publishCommunityVersion,
  readAppliedCommunitySongs,
  readCommunityRelease,
  setCommunityAudioDownloads,
  setCommunityChangePublished,
  setCommunitySharingEnabled,
  setCommunityUpdateMode,
  stageCommunityEdit,
  isCommunitySharingVisible,
} from "../src/lib/communityVersions.js";
import { DEFAULT_COMMUNITY } from "../src/lib/communities.js";

function memoryStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

const base = [
  { id: 1, titulo: "Cantai", letra: "Cantai ao Senhor", cifraLetra: ["G"], audioArquivo: "cantai.mp3", audioNome: "cantai.mp3" },
];

test("alteração fica no rascunho até a versão ser gerada", () => {
  const storage = memoryStorage();
  const saved = stageCommunityEdit("padrao", {
    fallbackSongs: base,
    tipo: "alterada",
    song: { ...base[0], letra: "Cantai ao Senhor Deus" },
  }, storage);
  assert.equal(saved.letra, "Cantai ao Senhor Deus");
  assert.equal(readAppliedCommunitySongs("padrao", storage), null);
  const release = readCommunityRelease("padrao", storage);
  assert.equal(release.alteracoes.length, 1);
  assert.equal(release.alteracoes[0].detalhes.includes("Letra"), true);
  assert.equal(release.pendente, false);
});

test("gerar versão manual não aplica, e a automática aplica neste aparelho", () => {
  const storage = memoryStorage();
  stageCommunityEdit("padrao", {
    fallbackSongs: base,
    tipo: "criada",
    song: { titulo: "Nova", letra: "Letra nova", cifraLetra: ["D"] },
  }, storage);
  const manual = publishCommunityVersion("padrao", storage);
  assert.equal(manual.versao, "1.0.0");
  assert.equal(manual.applied, false);
  assert.equal(readAppliedCommunitySongs("padrao", storage), null);
  assert.equal(readCommunityRelease("padrao", storage).pendente, true);

  const storageAuto = memoryStorage();
  setCommunityUpdateMode("padrao", "automatica", storageAuto);
  stageCommunityEdit("padrao", {
    fallbackSongs: base,
    tipo: "criada",
    song: { titulo: "Nova", letra: "Letra nova" },
  }, storageAuto);
  const automatic = publishCommunityVersion("padrao", storageAuto);
  assert.equal(automatic.applied, true);
  assert.equal(automatic.songs.some((song) => song.titulo === "Nova"), true);
  assert.equal(readCommunityRelease("padrao", storageAuto).pendente, false);
});

test("alteração desmarcada continua no rascunho", () => {
  const storage = memoryStorage();
  stageCommunityEdit("padrao", {
    fallbackSongs: base,
    tipo: "alterada",
    song: { ...base[0], letra: "Letra publicada" },
  }, storage);
  stageCommunityEdit("padrao", {
    fallbackSongs: base,
    tipo: "criada",
    song: { titulo: "Fica", letra: "Ainda não" },
  }, storage);
  const draft = readCommunityRelease("padrao", storage);
  const held = draft.alteracoes.find((change) => change.titulo === "Fica");
  setCommunityChangePublished("padrao", held.id, false, storage);
  const published = publishCommunityVersion("padrao", storage);
  assert.equal(published.versao, "1.0.0");
  const after = readCommunityRelease("padrao", storage);
  assert.equal(after.alteracoes.length, 1);
  assert.equal(after.alteracoes[0].titulo, "Fica");
  applyCommunityRelease("padrao", storage);
  const songs = readAppliedCommunitySongs("padrao", storage);
  assert.equal(songs.some((song) => song.titulo === "Fica"), false);
  assert.equal(songs.find((song) => song.id === 1).letra, "Letra publicada");
});

test("desligar prévias tira o áudio da versão aplicada", () => {
  const storage = memoryStorage();
  assert.equal(communityAudioEnabled("padrao", storage), true);
  setCommunityUpdateMode("padrao", "automatica", storage);
  stageCommunityEdit("padrao", {
    fallbackSongs: base,
    tipo: "alterada",
    song: { ...base[0], letra: "Sem prévia na atualização" },
  }, storage);
  setCommunityAudioDownloads("padrao", false, storage);
  const published = publishCommunityVersion("padrao", storage);
  assert.equal(published.incluiAudio, false);
  assert.equal(published.songs[0].audioArquivo, "cantai.mp3");
  assert.equal(projectCommunitySongs("padrao", published.songs, storage)[0].audioArquivo, "");
});
