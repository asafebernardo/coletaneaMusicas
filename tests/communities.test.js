import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_COMMUNITY_ID,
  activateCommunity,
  countSongContent,
  createCommunity,
  createCommunitySong,
  deleteCommunity,
  deleteCommunitySong,
  downloadCommunity,
  getActiveCommunity,
  getPersonalEnvironmentCommunity,
  hasUserCreatedCommunity,
  isCommunityReady,
  findCommunityByCode,
  listCommunities,
  readCommunityLogo,
  readCommunitySongs,
  setCommunityHomePadrao,
  updateCommunity,
  updateCommunitySong,
  writeCommunityLogo,
} from "../src/lib/communities.js";
import { communityMembersKey, readCommunityMembers } from "../src/lib/communityMembers.js";
import {
  collectLegacyPersonalSongsFromPadrao,
  readCommunityRelease,
  stageCommunityEdit,
} from "../src/lib/communityVersions.js";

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

const sampleSongs = [
  {
    id: 4,
    titulo: "Graças dou",
    letra: "Graças dou, Senhor",
    refrao: "",
    cifraLetra: [" D ", ""],
    cifraRefrao: [],
  },
  {
    id: 5,
    titulo: "Sem cifra",
    letra: "",
    refrao: "",
    cifraLetra: ["", " "],
    cifraRefrao: [],
  },
];

test("cria comunidade com código e impede nome repetido", () => {
  const storage = memoryStorage();
  const created = createCommunity({ nome: "  Jovens  ", sigla: "JOV", descricao: "Quarta à noite" }, storage);
  assert.equal(created.origem, "local");
  assert.equal(created.sobre, "");
  assert.equal(isCommunityReady(created.id, storage), true);
  assert.match(created.codigo, /^[A-Z0-9]{6}$/);
  assert.equal(findCommunityByCode(created.codigo, storage)?.id, created.id);
  assert.throws(
    () => createCommunity({ nome: "Coletanea de Louvor", sigla: "CL" }, storage),
    /comunidade_duplicada/,
  );
  assert.throws(() => createCommunity({ nome: "   ", sigla: "X" }, storage), /nome_invalido/);
  assert.throws(() => createCommunity({ nome: "Nova", sigla: "" }, storage), /sigla_invalida/);
  assert.equal(getActiveCommunity(storage).id, DEFAULT_COMMUNITY_ID);
});

test("ambiente pessoal é a coletânea principal ou a última comunidade local", () => {
  const storage = memoryStorage();
  assert.equal(getPersonalEnvironmentCommunity(storage).id, DEFAULT_COMMUNITY_ID);
  const local = createCommunity({ nome: "Minha", sigla: "MIN" }, storage);
  assert.equal(getPersonalEnvironmentCommunity(storage).id, local.id);
});

test("primeira comunidade absorve músicas gravadas antes na coletânea principal", () => {
  const storage = memoryStorage();
  stageCommunityEdit("padrao", {
    fallbackSongs: [],
    tipo: "criada",
    song: { titulo: "Louvor novo", letra: "Texto da letra" },
  }, storage);
  assert.equal(collectLegacyPersonalSongsFromPadrao(storage).length, 1);
  const created = createCommunity({ nome: "Meu repertório", sigla: "MR" }, storage);
  const songs = readCommunitySongs(created.id, storage);
  assert.equal(songs.length, 1);
  assert.equal(songs[0].titulo, "Louvor novo");
  assert.equal(collectLegacyPersonalSongsFromPadrao(storage).length, 0);
  assert.equal(hasUserCreatedCommunity(storage), true);
  assert.equal(readCommunityRelease(created.id, storage).compartilhamentoHabilitado, false);
});

test("encontra a comunidade pelo código digitado ou pelo QR Code", () => {
  const storage = memoryStorage();
  const created = createCommunity({ nome: "Jovens", sigla: "JOV" }, storage);
  assert.equal(findCommunityByCode(`cantavi-comunidade:${created.codigo}`, storage)?.id, created.id);
  assert.equal(findCommunityByCode("lou vor", storage)?.id, DEFAULT_COMMUNITY_ID);
  assert.equal(findCommunityByCode("https://cantavi.app/?comunidade=LOUVOR", storage)?.id, DEFAULT_COMMUNITY_ID);
  assert.equal(findCommunityByCode("XXXXXX", storage), null);
  storage.setItem("coletanea-communities", JSON.stringify([{
    id: "c-antiga",
    nome: "Antiga",
    descricao: "",
    origem: "local",
    codigo: "ABC123",
  }]));
  assert.equal(findCommunityByCode("ABC123", storage)?.nome, "Antiga");
});

test("comunidade local criada fica pronta para ativar", () => {
  const storage = memoryStorage();
  const community = createCommunity({ nome: "Igreja", sigla: "IGR", descricao: "Sede" }, storage);
  assert.equal(isCommunityReady(community.id, storage), true);
  activateCommunity(community.id, storage);
  assert.equal(getActiveCommunity(storage).id, community.id);
});

test("só ativa depois do download quando o pacote ainda não está pronto", async () => {
  const storage = memoryStorage();
  const community = createCommunity({ nome: "Célula", sigla: "CEL" }, storage);
  storage.setItem(`coletanea-community-pack:${community.id}`, JSON.stringify({ ready: false, songs: [] }));
  assert.throws(() => activateCommunity(community.id, storage), /comunidade_nao_baixada/);
  const result = await downloadCommunity(community, {
    storage,
    loadSongs: async () => sampleSongs,
  });
  assert.equal(result.songs.length, sampleSongs.length);
  activateCommunity(community.id, storage);
  assert.equal(getActiveCommunity(storage).id, community.id);
});

test("cancela o download sem abrir a comunidade", async () => {
  const storage = memoryStorage();
  const community = createCommunity({ nome: "Ensaio", sigla: "ENS" }, storage);
  storage.setItem(`coletanea-community-pack:${community.id}`, JSON.stringify({ ready: false, songs: [] }));
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    downloadCommunity(community, {
      storage,
      signal: controller.signal,
      minPhaseMs: 0,
      loadSongs: async () => sampleSongs,
    }),
    (error) => error?.name === "AbortError",
  );
  assert.equal(getActiveCommunity(storage).id, DEFAULT_COMMUNITY_ID);
});

test("a coletânea principal não grava as músicas de novo no aparelho", async () => {
  const storage = memoryStorage();
  await downloadCommunity(
    { id: DEFAULT_COMMUNITY_ID, nome: "Coletânea de Louvor", origem: "catalogo" },
    { storage, loadSongs: async () => sampleSongs },
  );
  const raw = storage.getItem(`coletanea-community-pack:${DEFAULT_COMMUNITY_ID}`);
  const pack = JSON.parse(raw);
  assert.equal(pack.ready, true);
  assert.equal("songs" in pack, false);
});

test("músicas da comunidade local ficam separadas da coletânea principal", () => {
  const storage = memoryStorage();
  const community = createCommunity({ nome: "Célula", sigla: "CEL2" }, storage);
  assert.throws(
    () => createCommunitySong({ titulo: "Nova", letra: "Texto" }, storage),
    /comunidade_catalogo/,
  );
  activateCommunity(community.id, storage);
  const created = createCommunitySong({
    titulo: "Hino local",
    letra: "Só nesta comunidade",
  }, storage);
  assert.equal(created.titulo, "Hino local");
  assert.throws(
    () => createCommunitySong({ titulo: "Com áudio", letra: "Texto", audioDataUrl: "data:audio/mp3;base64,AA" }, storage),
    /midia_comunidade/,
  );
});

test("guarda apresentação formatada e usa o texto puro como descrição", () => {
  const storage = memoryStorage();
  const created = createCommunity({
    nome: "Coral",
    sigla: "COR",
    sobre: '<p>Somos o <strong>coral</strong> da igreja.</p><script>alert(1)</script>',
  }, storage);
  assert.equal(created.sobre, "<p>Somos o <strong>coral</strong> da igreja.</p>");
  assert.equal(created.descricao, "Somos o coral da igreja.");
});

test("comunidade local começa com o criador como participante", () => {
  const storage = memoryStorage();
  const created = createCommunity({ nome: "Coral", sigla: "COR" }, storage);
  const members = readCommunityMembers(created, storage);
  assert.equal(members.length, 1);
  assert.equal(members[0].papel, "criador");
  deleteCommunity(created.id, storage);
  assert.equal(storage.getItem(communityMembersKey(created.id)), null);
});

test("atualiza comunidade local sem tratar o próprio nome como duplicado", () => {
  const storage = memoryStorage();
  const created = createCommunity({
    nome: "Coral",
    sigla: "COR",
    sobre: "<p>Olá</p>",
  }, storage);
  createCommunity({ nome: "Jovens", sigla: "JOV" }, storage);
  const updated = updateCommunity({
    id: created.id,
    nome: "Coral",
    sigla: "CRL",
    sobre: "<p>Novo <strong>texto</strong></p>",
  }, storage);
  assert.equal(updated.id, created.id);
  assert.equal(updated.codigo, created.codigo);
  assert.equal(updated.sigla, "CRL");
  assert.equal(updated.sobre, "<p>Novo <strong>texto</strong></p>");
  assert.throws(
    () => updateCommunity({ id: created.id, nome: "Jovens", sigla: "X" }, storage),
    /comunidade_duplicada/,
  );
  assert.throws(
    () => updateCommunity({ id: DEFAULT_COMMUNITY_ID, nome: "Outra", sigla: "OT" }, storage),
    /comunidade_invalida/,
  );
});

test("exclui comunidade local e volta à coletânea se estava aberta", () => {
  const storage = memoryStorage();
  const created = createCommunity({ nome: "Coral", sigla: "COR" }, storage);
  writeCommunityLogo(created.id, "data:image/png;base64,SUB", storage);
  activateCommunity(created.id, storage);
  assert.equal(getActiveCommunity(storage).id, created.id);
  deleteCommunity(created.id, storage);
  assert.equal(listCommunities(storage).some((community) => community.id === created.id), false);
  assert.equal(getActiveCommunity(storage).id, DEFAULT_COMMUNITY_ID);
  assert.equal(readCommunityLogo(created.id, storage), "");
  assert.equal(isCommunityReady(created.id, storage), false);
  assert.throws(() => deleteCommunity(DEFAULT_COMMUNITY_ID, storage), /comunidade_invalida/);
});

test("cada comunidade guarda a própria logo", () => {
  const storage = memoryStorage();
  const mainLogo = "data:image/png;base64,MAIN";
  const created = createCommunity({ nome: "Jovens", sigla: "JOV" }, storage);
  writeCommunityLogo(DEFAULT_COMMUNITY_ID, mainLogo, storage);
  writeCommunityLogo(created.id, "data:image/png;base64,SUB", storage);
  assert.equal(readCommunityLogo(DEFAULT_COMMUNITY_ID, storage), mainLogo);
  assert.equal(readCommunityLogo(created.id, storage), "data:image/png;base64,SUB");
  writeCommunityLogo(created.id, "", storage);
  assert.equal(readCommunityLogo(created.id, storage), "");
  assert.equal(readCommunityLogo(DEFAULT_COMMUNITY_ID, storage), mainLogo);
});

test("comunidade local adota Letras ou Cifras como padrão da home", () => {
  const storage = memoryStorage();
  const created = createCommunity({ nome: "Coral", sigla: "COR" }, storage);
  assert.equal(created.homePadrao, "letras");
  const updated = setCommunityHomePadrao(created.id, "cifras", storage);
  assert.equal(updated.homePadrao, "cifras");
  assert.equal(listCommunities(storage).find((item) => item.id === created.id).homePadrao, "cifras");
  assert.throws(() => setCommunityHomePadrao(DEFAULT_COMMUNITY_ID, "letras", storage), /comunidade_invalida/);
});
