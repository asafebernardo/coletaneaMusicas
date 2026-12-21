import assert from "node:assert/strict";
import test from "node:test";
import { readSongThemes, SONG_THEMES_KEY } from "../src/lib/songThemes.js";
import { resolveThemeColors } from "../src/lib/themeAppearance.js";

function withStorage(storage) {
  const original = globalThis.localStorage;
  const items = new Map();
  const deleted = new Set();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    writable: true,
    value: {
      getItem(key) {
        if (deleted.has(key)) return null;
        if (items.has(key)) return items.get(key);
        if (storage.getItem) return storage.getItem(key);
        return null;
      },
      setItem(key, value) {
        deleted.delete(key);
        items.set(key, String(value));
      },
      removeItem(key) {
        deleted.add(key);
        items.delete(key);
      },
    },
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

test("migra temas padrão antigos para o novo esquema", () => {
  const restore = withStorage({
    getItem(key) {
      if (key === SONG_THEMES_KEY) return null;
      if (key === "coletanea-standard-themes") {
        return JSON.stringify([
          { id: "pascoa-legado", name: "Páscoa", songIds: [1, 2] },
          { id: "natal", name: "Natal", songIds: [3] },
        ]);
      }
      return null;
    },
  });
  try {
    const themes = readSongThemes();
    assert.deepEqual(themes, [
      { id: "pascoa-legado", name: "Páscoa", description: "", color: null, songIds: [1, 2] },
      { id: "natal", name: "Natal", description: "", color: null, songIds: [3] },
    ]);
    assert.equal(localStorage.getItem("coletanea-standard-themes"), null);
    assert.equal(JSON.parse(localStorage.getItem(SONG_THEMES_KEY) || "[]").length, 2);
  } finally {
    restore();
  }
});

test("mescla músicas de temas padrão com o mesmo nome sem duplicar", () => {
  const restore = withStorage({
    getItem(key) {
      if (key === SONG_THEMES_KEY) {
        return JSON.stringify([{ id: "a", name: "Páscoa", songIds: [1] }]);
      }
      if (key === "coletanea-standard-themes") {
        return JSON.stringify([{ id: "b", name: "Páscoa", songIds: [1, 2] }]);
      }
      return null;
    },
  });
  try {
    const themes = readSongThemes();
    assert.equal(themes.length, 1);
    assert.deepEqual(themes[0].songIds, [1, 2]);
    assert.equal(localStorage.getItem("coletanea-standard-themes"), null);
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
