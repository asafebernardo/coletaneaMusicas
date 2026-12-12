import assert from "node:assert/strict";
import test from "node:test";
import { completeOnboarding, ONBOARDING_KEY, readOnboarding } from "../src/lib/onboarding.js";
import { pathForHomeEntry } from "../src/lib/experimentalHome.js";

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

test("onboarding começa incompleto e grava o caminho escolhido", () => {
  const storage = memoryStorage();
  assert.deepEqual(readOnboarding(storage), { completed: false, path: "" });
  completeOnboarding("comunidade", storage);
  assert.deepEqual(readOnboarding(storage), { completed: true, path: "comunidade" });
  completeOnboarding("pessoal", storage);
  assert.equal(JSON.parse(storage.getItem(ONBOARDING_KEY)).path, "pessoal");
  assert.equal(readOnboarding(storage).path, "pessoal");
});

test("tela inicial da comunidade usa letras quando o padrão está disponível", () => {
  assert.equal(pathForHomeEntry("letras"), "/catalog/lyrics");
  assert.equal(pathForHomeEntry("cifras"), "/");
  assert.equal(pathForHomeEntry("playlists"), "/previews");
});
