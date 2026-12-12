import assert from "node:assert/strict";
import test from "node:test";
import {
  readSongMetaHeaderCentered,
  readSongMetaPlacement,
  SONG_META_HEADER_CENTER_KEY,
  SONG_META_PLACEMENT_KEY,
} from "../src/lib/songMetaDisplayPreference.js";

function memoryStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
  };
}

test("título da música fica no conteúdo por padrão", () => {
  const storage = memoryStorage();
  assert.equal(readSongMetaPlacement(storage), "content");
  assert.equal(readSongMetaHeaderCentered(storage), false);
});

test("preferência move metadados para o topo", () => {
  const storage = memoryStorage();
  storage.setItem(SONG_META_PLACEMENT_KEY, "header");
  storage.setItem(SONG_META_HEADER_CENTER_KEY, "1");
  assert.equal(readSongMetaPlacement(storage), "header");
  assert.equal(readSongMetaHeaderCentered(storage), true);
});