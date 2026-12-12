import assert from "node:assert/strict";
import test from "node:test";
import {
  ADMIN_UI_VIEW,
  pathRequiresAdminUi,
  readAdminUiViewMode,
  writeAdminUiViewMode,
} from "../src/lib/adminUiPreview.js";

function memoryStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

test("visualização admin é o padrão e pode alternar para cliente", () => {
  const storage = memoryStorage();
  assert.equal(readAdminUiViewMode(storage), ADMIN_UI_VIEW.admin);
  writeAdminUiViewMode(ADMIN_UI_VIEW.client, storage);
  assert.equal(readAdminUiViewMode(storage), ADMIN_UI_VIEW.client);
  writeAdminUiViewMode(ADMIN_UI_VIEW.admin, storage);
  assert.equal(readAdminUiViewMode(storage), ADMIN_UI_VIEW.admin);
});

test("rotas administrativas são detectadas para o preview mobile", () => {
  assert.equal(pathRequiresAdminUi("/admin"), true);
  assert.equal(pathRequiresAdminUi("/songs/new"), true);
  assert.equal(pathRequiresAdminUi("/songs/12/edit"), true);
  assert.equal(pathRequiresAdminUi("/catalog/lyrics"), false);
  assert.equal(pathRequiresAdminUi("/more"), false);
});