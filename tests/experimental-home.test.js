import assert from "node:assert/strict";
import test from "node:test";
import {
  applyCommunityHomePadrao,
  consumeHomeEntry,
  EXPERIMENTAL_HOME_KEY,
  filterExperimentalSongs,
  HOME_ENTRY_CONSUMED_KEY,
  HOME_ENTRY_KEY,
  homeNavIsActive,
  navForHomeEntry,
  readExperimentalHome,
  readHomeEntry,
  writeHomeEntry,
} from "../src/lib/experimentalHome.js";

test("home experimental começa desativada e respeita a preferência salva", () => {
  const storage = (value) => ({ getItem: (key) => key === EXPERIMENTAL_HOME_KEY ? value : null });
  assert.equal(readExperimentalHome(storage(null)), false);
  assert.equal(readExperimentalHome(storage("0")), false);
  assert.equal(readExperimentalHome(storage("1")), true);
});

test("listas experimentais incluem apenas músicas com o conteúdo correspondente", () => {
  const lyrics = { id: 1, letra: "Letra" };
  const voices = { id: 2, letra: "Letra", letraVozes: "Vozes" };
  const chorus = { id: 3, refrao: "Refrão" };
  const empty = { id: 4 };
  const songs = [lyrics, voices, chorus, empty];
  assert.deepEqual(filterExperimentalSongs(songs, "letras"), [lyrics, voices, chorus]);
  assert.deepEqual(filterExperimentalSongs(songs, "vozes"), [voices]);
  assert.throws(() => filterExperimentalSongs(songs, "cifras"));
});

test("atalho da home guarda o padrão e consome só no primeiro acesso da sessão", () => {
  const store = new Map();
  const storage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => { store.set(key, String(value)); },
    removeItem: (key) => { store.delete(key); },
  };
  assert.equal(readHomeEntry(storage), "");
  writeHomeEntry("letras", storage);
  assert.equal(storage.getItem(HOME_ENTRY_KEY), "letras");
  assert.equal(readHomeEntry(storage), "letras");
  assert.throws(() => writeHomeEntry("vozes", storage));
  assert.equal(consumeHomeEntry(storage), true);
  assert.equal(storage.getItem(HOME_ENTRY_CONSUMED_KEY), "1");
  assert.equal(consumeHomeEntry(storage), false);
});

test("atalho da home usa o padrão da comunidade até haver escolha neste aparelho", () => {
  const store = new Map();
  const storage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => { store.set(key, String(value)); },
    removeItem: (key) => { store.delete(key); },
  };
  const community = { id: "c-1", homePadrao: "cifras" };
  assert.equal(readHomeEntry(storage, community), "cifras");
  applyCommunityHomePadrao(community, storage);
  assert.equal(storage.getItem(`${HOME_ENTRY_KEY}:c-1`), "cifras");
  writeHomeEntry("letras", storage, "c-1");
  assert.equal(readHomeEntry(storage, community), "letras");
});

test("menu inferior segue o padrão da home ou da comunidade", () => {
  assert.deepEqual(navForHomeEntry("letras"), { id: "letras", label: "Letras", to: "/catalog/lyrics" });
  assert.deepEqual(navForHomeEntry("cifras"), { id: "cifras", label: "Cifras", to: "/catalog" });
  assert.deepEqual(navForHomeEntry("playlists"), { id: "playlists", label: "Playlists", to: "/previews" });
  assert.deepEqual(navForHomeEntry(""), { id: "", label: "Músicas", to: "/catalog" });
  assert.equal(homeNavIsActive("/catalog/lyrics", "/catalog/lyrics"), true);
  assert.equal(homeNavIsActive("/songs/12", "/catalog/lyrics"), true);
  assert.equal(homeNavIsActive("/previews", "/catalog/lyrics"), false);
  assert.equal(homeNavIsActive("/previews", "/previews"), true);
  assert.equal(homeNavIsActive("/more", "/previews"), false);
});
