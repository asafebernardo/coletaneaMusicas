import assert from "node:assert/strict";
import test from "node:test";
import { EXPERIMENTAL_HOME_KEY, filterExperimentalSongs, readExperimentalHome } from "../src/lib/experimentalHome.js";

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
