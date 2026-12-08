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

test("não há funcionalidades beta ativas", () => {
  const data = storage();
  assert.deepEqual(readBetaPreferences(data), {
    visible: true,
    features: {},
  });
  assert.throws(() => writeBetaFeature(data, "categorias", true));
});

test("ignora preferências antigas de funcionalidades beta", () => {
  const data = storage({
    [BETA_FEATURES_KEY]: "1",
    [BETA_SELECTION_KEY]: '{"previsualizacao":true,"compartilhamento":true,"temas":true,"categorias":true}',
  });
  assert.deepEqual(readBetaPreferences(data).features, {});
});

test("desativar e reativar o beta geral não reativa funcionalidades", () => {
  const data = storage({ [BETA_FEATURES_KEY]: "1", [BETA_SELECTION_KEY]: '{"categorias":true}' });
  writeBetaVisibility(data, false);
  assert.equal(readBetaPreferences(data).visible, false);
  assert.deepEqual(readBetaPreferences(data).features, {});
  writeBetaVisibility(data, true);
  assert.deepEqual(readBetaPreferences(data).features, {});
  assert.throws(() => writeBetaFeature(data, "categorias", true));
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
