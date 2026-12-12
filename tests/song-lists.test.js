import assert from "node:assert/strict";
import test from "node:test";
import {
  LIST_SCOPE,
  addSongToList,
  createList,
  readLists,
  removeSongFromList,
} from "../src/lib/songLists.js";

const storage = new Map();

globalThis.window = {
  dispatchEvent() {},
  addEventListener() {},
  removeEventListener() {},
};

globalThis.localStorage = {
  getItem(key) {
    return storage.has(key) ? storage.get(key) : null;
  },
  setItem(key, value) {
    storage.set(key, String(value));
  },
  removeItem(key) {
    storage.delete(key);
  },
};

test("listas pessoais não misturam com listas da comunidade", () => {
  storage.clear();
  createList(LIST_SCOPE.personal, "Páscoa");
  assert.equal(readLists(LIST_SCOPE.personal).length, 1);
  assert.equal(readLists(LIST_SCOPE.community).length, 0);
});

test("adiciona e remove música da lista pessoal", () => {
  storage.clear();
  createList(LIST_SCOPE.personal, "Gratidão");
  const list = readLists(LIST_SCOPE.personal)[0];
  addSongToList(LIST_SCOPE.personal, list.id, 3);
  assert.deepEqual(readLists(LIST_SCOPE.personal)[0].songIds, [3]);
  removeSongFromList(LIST_SCOPE.personal, list.id, 3);
  assert.deepEqual(readLists(LIST_SCOPE.personal)[0].songIds, []);
});