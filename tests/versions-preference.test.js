import assert from "node:assert/strict";
import test from "node:test";
import {
  readVersionNotesVisible,
  SHOW_VERSIONS_KEY,
} from "../src/lib/versionsPreference.js";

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

test("notas de versão ficam ocultas por padrão", () => {
  const storage = memoryStorage();
  assert.equal(readVersionNotesVisible(storage), false);
});

test("preferência liga notas do app e da comunidade", () => {
  const storage = memoryStorage();
  storage.setItem(SHOW_VERSIONS_KEY, "1");
  assert.equal(readVersionNotesVisible(storage), true);
});