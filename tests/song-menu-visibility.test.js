import assert from "node:assert/strict";
import test from "node:test";
import {
  MENU_VISIBILITY,
  readChronologyMenuVisibility,
  resolveSongMenuOptionLocked,
  resolveSongMenuOptionVisible,
  showChronologyUserSettings,
  writeChronologyMenuVisibility,
} from "../src/lib/songMenuVisibility.js";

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

test("cronologia no menu começa oculta para usuários finais", () => {
  const storage = memoryStorage();
  globalThis.localStorage = storage;
  assert.equal(readChronologyMenuVisibility(), MENU_VISIBILITY.hidden);
  assert.equal(
    resolveSongMenuOptionVisible(MENU_VISIBILITY.hidden, { adminBypass: false, supported: true }),
    false,
  );
});

test("configuração de cronologia em Geral some quando oculto para usuários", () => {
  assert.equal(showChronologyUserSettings({ mode: MENU_VISIBILITY.hidden }), false);
  assert.equal(showChronologyUserSettings({ mode: MENU_VISIBILITY.hidden, adminBypass: true }), true);
  assert.equal(showChronologyUserSettings({ mode: MENU_VISIBILITY.supportedOnly }), true);
  assert.equal(showChronologyUserSettings({ mode: MENU_VISIBILITY.showLocked }), true);
});

test("modo só com suporte e mostrar bloqueado", () => {
  writeChronologyMenuVisibility(MENU_VISIBILITY.supportedOnly);
  assert.equal(
    resolveSongMenuOptionVisible(MENU_VISIBILITY.supportedOnly, { adminBypass: false, supported: false }),
    false,
  );
  assert.equal(
    resolveSongMenuOptionVisible(MENU_VISIBILITY.supportedOnly, { adminBypass: false, supported: true }),
    true,
  );
  assert.equal(
    resolveSongMenuOptionVisible(MENU_VISIBILITY.showLocked, { adminBypass: false, supported: false }),
    true,
  );
  assert.equal(
    resolveSongMenuOptionLocked(MENU_VISIBILITY.showLocked, { adminBypass: false, supported: false }),
    true,
  );
  assert.equal(
    resolveSongMenuOptionVisible(MENU_VISIBILITY.showLocked, { adminBypass: true, supported: false }),
    true,
  );
  assert.equal(
    resolveSongMenuOptionLocked(MENU_VISIBILITY.showLocked, { adminBypass: true, supported: false }),
    false,
  );
});