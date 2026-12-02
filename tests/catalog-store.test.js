import assert from "node:assert/strict";
import test from "node:test";
import { createCatalogStore } from "../src/lib/catalogStore.js";

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((ok, fail) => {
    resolve = ok;
    reject = fail;
  });
  return { promise, resolve, reject };
}

function makeStore(options) {
  return createCatalogStore({
    normalize: (songs) => {
      if (!Array.isArray(songs)) throw new Error("invalid");
      return [...songs].sort((a, b) => a.id - b.id);
    },
    messageForError: (error) => error.message,
    ...options,
  });
}

test("reutiliza catálogo em memória enquanto atualiza a cópia offline", async () => {
  const fresh = deferred();
  let calls = 0;
  const store = makeStore({
    loadCached: async () => [{ id: 1, title: "Antiga" }],
    loadFresh: () => {
      calls += 1;
      return fresh.promise;
    },
  });
  const changes = [];
  store.subscribe(() => changes.push(store.getSnapshot()));
  const loading = store.ensureLoaded();
  await Promise.resolve();
  assert.equal(store.getSnapshot().status, "ready");
  assert.equal(store.getSnapshot().songs[0].title, "Antiga");
  assert.equal(store.ensureLoaded(), loading);
  fresh.resolve([{ id: 1, title: "Atualizada" }]);
  await loading;
  assert.equal(store.getSnapshot().songs[0].title, "Atualizada");
  assert.equal(calls, 1);
  assert.equal(changes.length, 2);
  store.ensureLoaded();
  assert.equal(calls, 1);
});

test("não substitui edição salva por resposta antiga de sincronização", async () => {
  const fresh = deferred();
  const store = makeStore({
    loadCached: async () => [{ id: 1, title: "Antiga" }],
    loadFresh: () => fresh.promise,
  });
  const loading = store.ensureLoaded();
  await Promise.resolve();
  store.updateSongs((songs) => songs.map((song) => ({ ...song, title: "Editada" })));
  fresh.resolve([{ id: 1, title: "Antiga" }]);
  await loading;
  assert.equal(store.getSnapshot().songs[0].title, "Editada");
});

test("mantém alterações ordenadas e notifica assinantes", async () => {
  const store = makeStore({ loadFresh: async () => [{ id: 2 }, { id: 1 }] });
  await store.ensureLoaded();
  let notifications = 0;
  const unsubscribe = store.subscribe(() => { notifications += 1; });
  store.updateSongs((songs) => [...songs, { id: 3 }]);
  store.updateSongs((songs) => songs.filter((song) => song.id !== 1));
  assert.deepEqual(store.getSnapshot().songs.map((song) => song.id), [2, 3]);
  assert.equal(notifications, 2);
  unsubscribe();
});

test("informa falha sem cópia e permite nova tentativa", async () => {
  let calls = 0;
  const store = makeStore({
    loadFresh: async () => {
      calls += 1;
      if (calls === 1) throw new Error("sem conexão");
      return [{ id: 2 }];
    },
  });
  await store.ensureLoaded();
  assert.equal(store.getSnapshot().status, "error");
  assert.equal(store.getSnapshot().error, "sem conexão");
  await store.ensureLoaded();
  assert.equal(store.getSnapshot().status, "ready");
  assert.equal(store.getSnapshot().songs[0].id, 2);
});

test("mantém cópia offline quando a atualização falha", async () => {
  const store = makeStore({
    loadCached: async () => [{ id: 1 }],
    loadFresh: async () => { throw new Error("sem conexão"); },
  });
  const warn = console.warn;
  const warnings = [];
  console.warn = (...args) => warnings.push(args);
  try {
    await store.ensureLoaded();
    assert.equal(store.getSnapshot().status, "ready");
    assert.equal(store.getSnapshot().songs[0].id, 1);
    assert.equal(warnings.length, 1);
  } finally {
    console.warn = warn;
  }
});

test("uma sincronização recente prevalece sobre a mais antiga", async () => {
  const older = deferred();
  const newer = deferred();
  let calls = 0;
  const store = makeStore({
    loadFresh: () => (++calls === 1 ? older.promise : newer.promise),
  });
  const first = store.refresh();
  const second = store.refresh();
  newer.resolve([{ id: 2 }]);
  await second;
  older.resolve([{ id: 1 }]);
  await first;
  assert.equal(store.getSnapshot().songs[0].id, 2);
});
