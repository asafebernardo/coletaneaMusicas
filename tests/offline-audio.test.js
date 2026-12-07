import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
const base = "https://example.test/coletanea/";
const catalogUrl = `${base}data/songs.json`;
const audioUrl = `${base}data/audios/song.mp3`;

function createWorker(fetch) {
  const stores = new Map();
  const caches = {
    async open(name) {
      if (!stores.has(name)) {
        const entries = new Map();
        stores.set(name, {
          async match(key) {
            return entries.get(typeof key === "string" ? key : key.url)?.clone();
          },
          async put(key, response) {
            entries.set(typeof key === "string" ? key : key.url, response.clone());
          },
          async keys() {
            return [...entries.keys()].map((url) => new Request(url));
          },
          async delete(key) {
            return entries.delete(typeof key === "string" ? key : key.url);
          },
        });
      }
      return stores.get(name);
    },
  };
  const context = vm.createContext({
    self: {
      registration: { scope: base },
      location: new URL(base),
      addEventListener() {},
    },
    caches,
    fetch,
    URL,
    Request,
    Response,
    Headers,
    console: { error() {} },
  });
  vm.runInContext(source, context);
  return { context, caches };
}

test("sincroniza prévias e responde a intervalos offline", async () => {
  let downloads = 0;
  const worker = createWorker(async (url, options) => {
    if (url === catalogUrl) return Response.json([{ audioArquivo: "song.mp3" }]);
    if (url === audioUrl && options?.method === "HEAD") {
      return new Response(null, { headers: { etag: '"v1"' } });
    }
    if (url === audioUrl) {
      downloads += 1;
      return new Response("abcdefghij", {
        headers: { "content-type": "audio/mpeg", etag: '"v1"' },
      });
    }
    throw new Error(`URL inesperada: ${url}`);
  });
  const messages = [];
  const port = { postMessage: (message) => messages.push(message) };
  await worker.context.syncAudio(port);
  assert.equal(messages.at(-1).status, "ready");
  assert.equal(messages.at(-1).completed, 1);
  assert.ok(messages.some((message) => message.downloadStarted && message.processed === 0));
  assert.equal(messages.at(-1).downloadStarted, true);
  messages.length = 0;
  await worker.context.syncAudio(port);
  assert.equal(downloads, 1);
  assert.ok(messages.every((message) => !message.downloadStarted));

  const response = await worker.context.audioResponse(new Request(audioUrl, {
    headers: { range: "bytes=2-5" },
  }));
  assert.equal(response.status, 206);
  assert.equal(response.headers.get("content-range"), "bytes 2-5/10");
  assert.equal(await response.text(), "cdef");

  const suffix = await worker.context.audioResponse(new Request(audioUrl, {
    headers: { range: "bytes=-3" },
  }));
  assert.equal(await suffix.text(), "hij");
  const invalid = await worker.context.audioResponse(new Request(audioUrl, {
    headers: { range: "bytes=10-" },
  }));
  assert.equal(invalid.status, 416);
});

test("informa falha quando falta uma prévia offline", async () => {
  const worker = createWorker(async () => { throw new Error("offline"); });
  const appCache = await worker.caches.open("coletanea-louvor-v10");
  await appCache.put(catalogUrl, Response.json([{ audioArquivo: "song.mp3" }]));
  const messages = [];
  await worker.context.syncAudio({ postMessage: (message) => messages.push(message) });
  assert.equal(messages.at(-1).status, "error");
  assert.equal(messages.at(-1).completed, 0);
  assert.equal(messages.at(-1).total, 1);
});

test("atualiza um áudio alterado sem remover a versão anterior em caso de falha", async () => {
  let failDownload = false;
  const worker = createWorker(async (url, options) => {
    if (url === catalogUrl) return Response.json([{ audioArquivo: "song.mp3" }]);
    if (url === audioUrl && options?.method === "HEAD") {
      return new Response(null, { headers: { etag: '"v2"' } });
    }
    if (url === audioUrl && !failDownload) {
      return new Response("novo", { headers: { "content-type": "audio/mpeg", etag: '"v2"' } });
    }
    throw new Error("download falhou");
  });
  const cache = await worker.caches.open("coletanea-louvor-audios-v1");
  await cache.put(audioUrl, new Response("antigo", { headers: { etag: '"v1"' } }));
  const messages = [];
  const port = { postMessage: (message) => messages.push(message) };
  failDownload = true;
  await worker.context.syncAudio(port);
  assert.equal(messages.at(-1).status, "error");
  assert.equal(await (await cache.match(audioUrl)).text(), "antigo");
  failDownload = false;
  await worker.context.syncAudio(port);
  assert.equal(messages.at(-1).status, "ready");
  assert.equal(await (await cache.match(audioUrl)).text(), "novo");
});
