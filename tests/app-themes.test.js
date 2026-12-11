import assert from "node:assert/strict";
import test from "node:test";
import {
  clampImageOpacity,
  clampPatternOpacity,
  deleteCustomTheme,
  readAppThemes,
  saveCustomTheme,
  selectVisualTheme,
} from "../src/lib/appThemes.js";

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

const image = "data:image/webp;base64,abc";

test("opacidade do padrão e da imagem fica na faixa prevista", () => {
  assert.equal(clampPatternOpacity(0.01), 0.03);
  assert.equal(clampPatternOpacity(0.2), 0.08);
  assert.equal(clampImageOpacity(0.01), 0.05);
  assert.equal(clampImageOpacity(undefined), 0.15);
  assert.equal(clampImageOpacity(0.4), 0.35);
});

test("tema premium fica bloqueado sem o plano e o gratuito é aplicado", () => {
  const storage = memoryStorage();
  const blocked = selectVisualTheme("classico-dourado", { storage, premium: false });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, "premium");
  assert.equal(readAppThemes(storage).activeId, "");

  const selected = selectVisualTheme("pauta-sutil", { storage, premium: false });
  assert.equal(selected.ok, true);
  assert.equal(readAppThemes(storage).activeId, "pauta-sutil");
});

test("fundo próprio exige plano, imagem e nome, e pode ser apagado", () => {
  const storage = memoryStorage();
  const denied = saveCustomTheme({
    name: "Meu fundo",
    headerBgColor: "#2563EB",
    customImageUrl: image,
  }, { storage, premium: false });
  assert.equal(denied.reason, "premium");

  const saved = saveCustomTheme({
    name: "  Meu fundo  ",
    headerBgColor: "#2563eb",
    customImageUrl: image,
    customImageOpacity: 0.2,
  }, { storage, premium: true });
  assert.equal(saved.ok, true);
  assert.equal(saved.theme.name, "Meu fundo");
  assert.equal(saved.theme.customImageOpacity, 0.2);

  selectVisualTheme(saved.theme.id, { storage, premium: false });
  deleteCustomTheme(saved.theme.id, { storage });
  const stored = readAppThemes(storage);
  assert.equal(stored.custom.length, 0);
  assert.equal(stored.activeId, "");
});
