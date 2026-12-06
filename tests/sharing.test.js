import assert from "node:assert/strict";
import test from "node:test";
import { createSharedData, importSharedData, validateSharedData } from "../src/lib/sharing.js";
import { readCreditsVisibility, SHOW_CREDITS_KEY } from "../src/lib/creditsPreference.js";
import { readVersionsVisibility, SHOW_VERSIONS_KEY } from "../src/lib/versionsPreference.js";
import { MENU_SIZE_KEY, readMenuSize } from "../src/lib/menuSize.js";

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

test("exporta e importa favoritos juntando sem duplicar e sem alterar configurações", () => {
  const source = storage({
    "coletanea-favorite-song-ids": "[1,2]",
    "coletanea-theme": "dark",
  });
  const target = storage({
    "coletanea-favorite-song-ids": "[2,3]",
    "coletanea-theme": "light",
  });
  const backup = createSharedData(source);
  importSharedData(target, backup, { favoritesMode: "merge", importSettings: false });
  assert.deepEqual(JSON.parse(target.getItem("coletanea-favorite-song-ids")), [2, 3, 1]);
  assert.equal(target.getItem("coletanea-theme"), "light");
});

test("substitui favoritos e configurações, incluindo configurações sem valor salvo", () => {
  const backup = createSharedData(storage({
    "coletanea-favorite-song-ids": "[9]",
    "coletanea-accent": "roxo",
  }));
  const target = storage({
    "coletanea-favorite-song-ids": "[2]",
    "coletanea-theme": "dark",
    "coletanea-accent": "azul",
    "unrelated": "preservado",
  });
  importSharedData(target, backup, { favoritesMode: "replace", importSettings: true });
  assert.equal(target.getItem("coletanea-favorite-song-ids"), "[9]");
  assert.equal(target.getItem("coletanea-accent"), "roxo");
  assert.equal(target.getItem("coletanea-theme"), null);
  assert.equal(target.getItem("unrelated"), "preservado");
});

test("rejeita arquivo inválido ou incompatível antes de alterar dados", () => {
  const target = storage({ "coletanea-favorite-song-ids": "[5]" });
  const backup = createSharedData(storage());
  for (const invalid of [
    { ...backup, version: 2 },
    { ...backup, favorites: [0] },
    { ...backup, settings: { ...backup.settings, "coletanea-theme": "invalido" } },
    { ...backup, settings: { ...backup.settings, extra: "valor" } },
  ]) {
    assert.throws(() => importSharedData(target, invalid, { favoritesMode: "replace", importSettings: true }));
    assert.equal(target.getItem("coletanea-favorite-song-ids"), "[5]");
  }
  assert.throws(() => validateSharedData(null));
});

test("restaura dados anteriores se a gravação falhar", () => {
  const target = storage({ "coletanea-favorite-song-ids": "[5]", "coletanea-theme": "light" });
  const originalSet = target.setItem;
  let failed = false;
  target.setItem = (key, value) => {
    if (key === "coletanea-theme" && !failed) {
      failed = true;
      throw new Error("storage full");
    }
    originalSet(key, value);
  };
  const backup = createSharedData(storage({ "coletanea-favorite-song-ids": "[7]", "coletanea-theme": "dark" }));
  assert.throws(() => importSharedData(target, backup, { favoritesMode: "replace", importSettings: true }));
  assert.equal(target.getItem("coletanea-favorite-song-ids"), "[5]");
  assert.equal(target.getItem("coletanea-theme"), "light");
});

test("compartilha a preferência beta e preserva seu valor ao importar arquivo antigo", () => {
  const source = storage({ "coletanea-show-beta-features": "1" });
  const backup = createSharedData(source);
  const target = storage({ "coletanea-show-beta-features": "0" });
  importSharedData(target, backup, { favoritesMode: "skip", importSettings: true });
  assert.equal(target.getItem("coletanea-show-beta-features"), "1");

  delete backup.settings["coletanea-show-beta-features"];
  target.setItem("coletanea-show-beta-features", "0");
  importSharedData(target, backup, { favoritesMode: "skip", importSettings: true });
  assert.equal(target.getItem("coletanea-show-beta-features"), "0");
  assert.throws(() => validateSharedData({
    ...backup,
    settings: { ...backup.settings, "coletanea-show-beta-features": "inválido" },
  }));
});

test("compartilha seleção beta e arquivos antigos com controle geral não ativam seleções antigas", () => {
  const source = storage({
    "coletanea-show-beta-features": "1",
    "coletanea-beta-selection": '{"temas":true}',
  });
  const backup = createSharedData(source);
  const target = storage();
  importSharedData(target, backup, { favoritesMode: "skip", importSettings: true });
  assert.equal(target.getItem("coletanea-beta-selection"), '{"temas":true}');
  assert.throws(() => validateSharedData({
    ...backup,
    settings: { ...backup.settings, "coletanea-beta-selection": '{"temas":"sim"}' },
  }));
  delete backup.settings["coletanea-beta-selection"];
  importSharedData(target, backup, { favoritesMode: "skip", importSettings: true });
  assert.equal(target.getItem("coletanea-beta-selection"), null);
});

test("compartilha a visibilidade de Versões e preserva a preferência ao importar arquivo antigo", () => {
  assert.equal(readVersionsVisibility(storage()), false);
  assert.equal(readVersionsVisibility(storage({ [SHOW_VERSIONS_KEY]: "0" })), false);
  assert.equal(readVersionsVisibility(storage({ [SHOW_VERSIONS_KEY]: "1" })), true);
  const backup = createSharedData(storage({ "coletanea-show-versions": "0" }));
  const target = storage();
  importSharedData(target, backup, { favoritesMode: "skip", importSettings: true });
  assert.equal(target.getItem("coletanea-show-versions"), "0");
  assert.throws(() => validateSharedData({
    ...backup,
    settings: { ...backup.settings, "coletanea-show-versions": "inválido" },
  }));
  delete backup.settings["coletanea-show-versions"];
  target.setItem("coletanea-show-versions", "1");
  importSharedData(target, backup, { favoritesMode: "skip", importSettings: true });
  assert.equal(target.getItem("coletanea-show-versions"), "1");
});

test("autor e banda começam ocultos e a preferência é compartilhada sem alterar importações antigas", () => {
  const source = storage();
  assert.equal(readCreditsVisibility(source), false);
  source.setItem(SHOW_CREDITS_KEY, "1");
  assert.equal(readCreditsVisibility(source), true);

  const backup = createSharedData(source);
  const target = storage();
  importSharedData(target, backup, { favoritesMode: "skip", importSettings: true });
  assert.equal(readCreditsVisibility(target), true);
  assert.throws(() => validateSharedData({
    ...backup,
    settings: { ...backup.settings, [SHOW_CREDITS_KEY]: "inválido" },
  }));
  delete backup.settings[SHOW_CREDITS_KEY];
  importSharedData(target, backup, { favoritesMode: "skip", importSettings: true });
  assert.equal(readCreditsVisibility(target), true);
  target.setItem(SHOW_CREDITS_KEY, "0");
  assert.equal(readCreditsVisibility(target), false);
});

test("tamanho dos menus usa padrão, é compartilhado e preserva escolhas ao importar arquivo antigo", () => {
  assert.equal(readMenuSize(storage()), "normal");
  assert.throws(() => readMenuSize(storage({ [MENU_SIZE_KEY]: "inválido" })));
  const backup = createSharedData(storage({ [MENU_SIZE_KEY]: "extra-large" }));
  const target = storage();
  importSharedData(target, backup, { favoritesMode: "skip", importSettings: true });
  assert.equal(readMenuSize(target), "extra-large");
  assert.throws(() => validateSharedData({
    ...backup,
    settings: { ...backup.settings, [MENU_SIZE_KEY]: "inválido" },
  }));
  delete backup.settings[MENU_SIZE_KEY];
  importSharedData(target, backup, { favoritesMode: "skip", importSettings: true });
  assert.equal(readMenuSize(target), "extra-large");
});

test("ignora a antiga preferência de reprodução em segundo plano", () => {
  const key = "coletanea-background-playback";
  const backup = createSharedData(storage({ [key]: "off" }));
  assert.equal(backup.settings[key], null);
  backup.settings[key] = "off";
  const target = storage();
  importSharedData(target, backup, { favoritesMode: "skip", importSettings: true });
  assert.equal(target.getItem(key), null);
});
