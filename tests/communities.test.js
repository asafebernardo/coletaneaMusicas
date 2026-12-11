import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_COMMUNITY_ID,
  activateCommunity,
  countSongContent,
  createCommunity,
  createCommunitySong,
  deleteCommunitySong,
  downloadCommunity,
  getActiveCommunity,
  isCommunityReady,
  findCommunityByCode,
  listCommunities,
  readCommunityLogo,
  readCommunitySongs,
  updateCommunitySong,
  writeCommunityLogo,
} from "../src/lib/communities.js";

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
  const created = createCommunity({ nome: "  Jovens  ", descricao: "Quarta à noite" }, storage);
  assert.equal(created.origem, "local");
  assert.match(created.codigo, /^[A-Z0-9]{6}$/);
  assert.equal(findCommunityByCode(created.codigo, storage)?.id, created.id);
  assert.throws(
    () => createCommunity({ nome: "Coletanea de Louvor" }, storage),
    /comunidade_duplicada/,
  );
  assert.throws(() => createCommunity({ nome: "   " }, storage), /nome_invalido/);
  assert.equal(getActiveCommunity(storage).id, DEFAULT_COMMUNITY_ID);
});

test("encontra a comunidade pelo código digitado ou pelo QR Code", () => {
  const storage = memoryStorage();
  const created = createCommunity({ nome: "Jovens" }, storage);
  assert.equal(findCommunityByCode(`cantavi-comunidade:${created.codigo}`, storage)?.id, created.id);
  assert.equal(findCommunityByCode("lou vor", storage)?.id, DEFAULT_COMMUNITY_ID);
  assert.equal(findCommunityByCode("https://cantavi.app/?comunidade=LOUVOR", storage)?.id, DEFAULT_COMMUNITY_ID);
  assert.equal(findCommunityByCode("XXXXXX", storage), null);
  storage.setItem("coletanea-communities", JSON.stringify([{
    id: "c-antiga",
    nome: "Antiga",
    descricao: "",
    origem: "local",
    criadaEm: "2026-01-01T00:00:00.000Z",
  }]));
  const antiga = listCommunities(storage).find((item) => item.id === "c-antiga");
  assert.match(antiga.codigo, /^[A-Z0-9]{6}$/);
  assert.notEqual(antiga.codigo, "LOUVOR");
  assert.equal(findCommunityByCode(antiga.codigo, storage)?.nome, "Antiga");
});

test("só ativa a comunidade depois de baixar músicas, letras e cifras", async () => {
  const storage = memoryStorage();
  const community = createCommunity({ nome: "Igreja", descricao: "Sede" }, storage);
  assert.equal(isCommunityReady(community.id, storage), false);
  assert.throws(() => activateCommunity(community.id, storage), /comunidade_nao_baixada/);

  const phases = [];
  const result = await downloadCommunity(community, {
    storage,
    minPhaseMs: 0,
    onProgress(update) {
      phases.push(update.phase);
      assert.ok(update.progress >= 0 && update.progress <= 100);
    },
    async loadSongs(onBytes) {
      onBytes(0.4);
      onBytes(1);
      return sampleSongs;
    },
  });

  assert.equal(getActiveCommunity(storage).id, DEFAULT_COMMUNITY_ID);
  assert.deepEqual(result.counts, countSongContent(sampleSongs));
  assert.equal(result.counts.musicas, 2);
  assert.equal(result.counts.letras, 1);
  assert.equal(result.counts.cifras, 1);
  assert.ok(phases.includes("musicas"));
  assert.ok(phases.includes("letras"));
  assert.ok(phases.includes("cifras"));
  assert.equal(phases.at(-1), "cifras");
  assert.equal(isCommunityReady(community.id, storage), true);

  activateCommunity(community.id, storage);
  assert.equal(getActiveCommunity(storage).id, community.id);
  assert.equal(readCommunitySongs(community.id, storage).length, 2);
});

test("cancela o download sem abrir a comunidade", async () => {
  const storage = memoryStorage();
  const community = createCommunity({ nome: "Célula" }, storage);
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    () => downloadCommunity(community, {
      storage,
      signal: controller.signal,
      minPhaseMs: 0,
      loadSongs: async () => sampleSongs,
    }),
    (error) => error.name === "AbortError",
  );
  assert.equal(isCommunityReady(community.id, storage), false);
  assert.equal(getActiveCommunity(storage).id, DEFAULT_COMMUNITY_ID);
});

test("a coletânea principal não grava as músicas de novo no aparelho", async () => {
  const storage = memoryStorage();
  await downloadCommunity(
    { id: DEFAULT_COMMUNITY_ID, nome: "Coletânea de Louvor", origem: "catalogo" },
    {
      storage,
      minPhaseMs: 0,
      loadSongs: async () => [{ id: 1, titulo: "Cantai", letra: "linha secreta", cifraLetra: ["G"], cifraRefrao: [] }],
    },
  );
  const raw = storage.getItem(`coletanea-community-pack:${DEFAULT_COMMUNITY_ID}`);
  assert.equal(raw.includes("linha secreta"), false);
  assert.equal(JSON.parse(raw).counts.musicas, 1);
  assert.equal(JSON.parse(raw).counts.cifras, 1);
});

test("músicas da comunidade local ficam separadas da coletânea principal", () => {
  const storage = memoryStorage();
  const community = createCommunity({ nome: "Ensaio" }, storage);
  assert.throws(
    () => createCommunitySong({ titulo: "Nova", letra: "Texto" }, storage),
    /comunidade_nao_baixada|comunidade_catalogo/,
  );
  storage.setItem(`coletanea-community-pack:${community.id}`, JSON.stringify({
    ready: true,
    songs: [],
    counts: { musicas: 0, letras: 0, cifras: 0 },
  }));
  activateCommunity(community.id, storage);
  const created = createCommunitySong({
    titulo: "Nova",
    letra: "Texto da comunidade",
    cifraLetra: ["A"],
    cifraRefrao: [],
  }, storage);
  assert.equal(created.titulo, "Nova");
  assert.throws(
    () => createCommunitySong({ titulo: "Com áudio", letra: "Texto", audioDataUrl: "data:audio/mp3;base64,AA" }, storage),
    /midia_comunidade/,
  );
  const updated = updateCommunitySong(created.id, {
    titulo: "Nova versão",
    letra: "Texto da comunidade",
    cifraLetra: ["C"],
  }, storage);
  assert.equal(updated.titulo, "Nova versão");
  deleteCommunitySong(created.id, storage);
  assert.equal(readCommunitySongs(community.id, storage).length, 0);
});

test("cada comunidade guarda a própria logo", () => {
  const storage = memoryStorage();
  const created = createCommunity({ nome: "Jovens" }, storage);
  const mainLogo = "data:image/jpeg;base64,principal";
  const localLogo = "data:image/png;base64,jovens";
  writeCommunityLogo(DEFAULT_COMMUNITY_ID, mainLogo, storage);
  writeCommunityLogo(created.id, localLogo, storage);
  assert.equal(readCommunityLogo(DEFAULT_COMMUNITY_ID, storage), mainLogo);
  assert.equal(readCommunityLogo(created.id, storage), localLogo);
  writeCommunityLogo(created.id, "", storage);
  assert.equal(readCommunityLogo(created.id, storage), "");
  assert.equal(readCommunityLogo(DEFAULT_COMMUNITY_ID, storage), mainLogo);
  assert.throws(() => writeCommunityLogo(created.id, "arquivo", storage), /logo_invalida/);
});
