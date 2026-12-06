import assert from "node:assert/strict";
import test from "node:test";
import {
  BETA_FEATURES_KEY,
  BETA_SELECTION_KEY,
  readBetaPreferences,
  writeBetaFeature,
  writeBetaVisibility,
} from "../src/lib/betaFeatures.js";

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

test("funcionalidades beta vêm desativadas sem preferências salvas", () => {
  const data = storage();
  assert.deepEqual(readBetaPreferences(data), {
    visible: true,
    features: { categorias: false, temas: false },
  });
  writeBetaFeature(data, "temas", true);
  assert.deepEqual(readBetaPreferences(data).features, {
    categorias: false, temas: true,
  });
});

test("ignora preferências antigas de beta para Playlists e Compartilhamento", () => {
  const data = storage({
    [BETA_FEATURES_KEY]: "1",
    [BETA_SELECTION_KEY]: '{"previsualizacao":true,"compartilhamento":true,"temas":true}',
  });
  assert.deepEqual(readBetaPreferences(data).features, {
    categorias: false, temas: true,
  });
  writeBetaFeature(data, "temas", false);
  assert.equal(data.getItem(BETA_SELECTION_KEY), '{"categorias":false,"temas":false}');
});

test("preferências anteriores e funcionalidades individuais são preservadas", () => {
  const data = storage({ [BETA_FEATURES_KEY]: "1" });
  assert.deepEqual(readBetaPreferences(data).features, {
    categorias: false, temas: false,
  });
  writeBetaFeature(data, "temas", true);
  assert.deepEqual(readBetaPreferences(data).features, {
    categorias: false, temas: true,
  });
  writeBetaFeature(data, "temas", false);
  assert.equal(readBetaPreferences(data).features.temas, false);
});

test("desativar e reativar o beta geral zera as opções individuais", () => {
  const data = storage({ [BETA_FEATURES_KEY]: "0" });
  assert.throws(() => writeBetaFeature(data, "temas", true));
  writeBetaVisibility(data, true);
  writeBetaFeature(data, "temas", true);
  writeBetaVisibility(data, false);
  assert.equal(readBetaPreferences(data).visible, false);
  assert.throws(() => writeBetaFeature(data, "temas", true));
  writeBetaVisibility(data, true);
  assert.deepEqual(readBetaPreferences(data).features, {
    categorias: false, temas: false,
  });
});

test("Categorias respeita ativação explícita e preferências antigas", () => {
  const data = storage({ [BETA_FEATURES_KEY]: "1", [BETA_SELECTION_KEY]: '{"temas":true}' });
  assert.equal(readBetaPreferences(data).features.categorias, false);
  writeBetaFeature(data, "categorias", true);
  assert.equal(readBetaPreferences(data).features.categorias, true);
  assert.equal(readBetaPreferences(data).features.temas, true);
  writeBetaFeature(data, "categorias", false);
  assert.equal(readBetaPreferences(data).features.categorias, false);
});

test("restaura seleção anterior se não conseguir mudar o controle geral", () => {
  const previous = '{"temas":true}';
  const data = storage({ [BETA_FEATURES_KEY]: "1", [BETA_SELECTION_KEY]: previous });
  const originalSet = data.setItem;
  data.setItem = (key, value) => {
    if (key === BETA_FEATURES_KEY) throw new Error("storage full");
    originalSet(key, value);
  };
  assert.throws(() => writeBetaVisibility(data, false));
  assert.equal(data.getItem(BETA_FEATURES_KEY), "1");
  assert.equal(data.getItem(BETA_SELECTION_KEY), previous);
});
