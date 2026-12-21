import assert from "node:assert/strict";
import test from "node:test";
import { readSongThemes, SONG_THEMES_KEY } from "../src/lib/songThemes.js";
import { resolveThemeColors } from "../src/lib/themeAppearance.js";

function withStorage(storage) {
  const original = globalThis.localStorage;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    writable: true,
    value: storage,
  });
  return () => {
    if (original === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = original;
  };
}

test("lê temas salvos com descrição e mantém compatibilidade", () => {
  const restore = withStorage({
    getItem(key) {
      if (key !== SONG_THEMES_KEY) return null;
      return JSON.stringify([
        { id: "pascoa", name: "Páscoa", description: "Celebração", songIds: [1, "2", 1] },
        { id: "gratidao", name: "Gratidão", songIds: [] },
      ]);
    },
  });
  try {
    assert.deepEqual(readSongThemes(), [
      { id: "pascoa", name: "Páscoa", description: "Celebração", color: null, songIds: [1, 2] },
      { id: "gratidao", name: "Gratidão", description: "", color: null, songIds: [] },
    ]);
  } finally {
    restore();
  }
});

test("atribui cores diferentes para cada tema", () => {
  const colors = resolveThemeColors([
    { id: "a", name: "Páscoa" },
    { id: "b", name: "Gratidão" },
    { id: "c", name: "Domingo" },
    { id: "d", name: "Natal" },
  ]);
  assert.equal(new Set(colors.values()).size, 4);
});
