const CACHE_NAME = "coletanea-louvor-v16";
const AUDIO_CACHE = "coletanea-louvor-audios-v1";
const BASE_URL = new URL("./", self.registration.scope);
const CATALOG_URL = new URL("data/songs.json", BASE_URL).href;
const SONG_THEMES_URL = new URL("data/song-themes.json", BASE_URL).href;
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./logo.jpeg",
  "./icon-192.png",
  "./icon-512.png",
];

function extractAppAssets(html, baseUrl) {
  const assets = new Set();
  for (const match of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)) {
    const url = new URL(match[1], baseUrl);
    if (url.origin === self.location.origin) assets.add(url.href);
  }
  for (const match of html.matchAll(/from\s*["']([^"']+\.(?:js|css))["']/g)) {
    const url = new URL(match[1], baseUrl);
    if (url.origin === self.location.origin) assets.add(url.href);
  }
  return [...assets];
}

async function precache(cache) {
  await cache.addAll(PRECACHE_URLS);
  const index = await cache.match(new URL("index.html", BASE_URL).href);
  if (!index) return;
  const html = await index.text();
  const assets = extractAppAssets(html, BASE_URL);
  const pending = [...assets];
  const seen = new Set(assets);
  while (pending.length) {
    const url = pending.shift();
    let response;
    try {
      response = await cache.match(url);
      if (!response) {
        response = await fetch(url, { cache: "no-cache" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        await cache.put(url, response.clone());
      }
    } catch (error) {
      console.error("Falha ao pré-carregar arquivo do app:", url, error);
      continue;
    }
    if (!response || !/\.m?js(?:\?|$)/i.test(new URL(url).pathname)) continue;
    const text = await response.clone().text();
    const references = [...text.matchAll(/(?:from\s*|import\s*\(\s*|new URL\(\s*)["']([^"']+\.m?js)["']/g)];
    for (const match of references) {
      const next = new URL(match[1], url).href;
      if (seen.has(next) || new URL(next).origin !== self.location.origin) continue;
      seen.add(next);
      pending.push(next);
    }
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await precache(cache);
    for (const url of [CATALOG_URL, SONG_THEMES_URL]) {
      try {
        const response = await fetch(url, { cache: "no-cache" });
        if (response.ok) await cache.put(url, response.clone());
      } catch (error) {
        console.error("Falha ao pré-carregar dados offline:", url, error);
      }
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith("coletanea-louvor-") && key !== CACHE_NAME && key !== AUDIO_CACHE)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

function isAudioUrl(url) {
  return url.origin === BASE_URL.origin && url.pathname.startsWith(`${BASE_URL.pathname}data/audios/`);
}

async function syncAudio(port) {
  const cache = await caches.open(AUDIO_CACHE);
  const appCache = await caches.open(CACHE_NAME);
  let catalog;
  let online = true;
  try {
    const response = await fetch(CATALOG_URL, { cache: "no-cache" });
    if (!response.ok) throw new Error(`Catálogo: HTTP ${response.status}`);
    catalog = await response.clone().json();
    if (!Array.isArray(catalog)) throw new Error("Catálogo inválido");
    await appCache.put(CATALOG_URL, response);
  } catch (error) {
    online = false;
    const response = await appCache.match(CATALOG_URL);
    if (!response) throw error;
    catalog = await response.json();
    if (!Array.isArray(catalog)) throw new Error("Catálogo offline inválido");
  }

  const urls = [...new Set(catalog
    .map((song) => String(song.audioArquivo ?? "").trim())
    .filter(Boolean)
    .map((name) => new URL(`data/audios/${encodeURIComponent(name)}`, BASE_URL).href))];
  let completed = 0;
  let failed = 0;
  let processed = 0;
  let downloadStarted = false;
  port.postMessage({ status: "downloading", completed, processed, total: urls.length });

  for (const url of urls) {
    try {
      const cached = await cache.match(url);
      if (!online) {
        if (!cached) throw new Error("Áudio não baixado");
      } else {
        let unchanged = false;
        if (cached) {
          const head = await fetch(url, { method: "HEAD", cache: "no-cache" });
          if (!head.ok) throw new Error(`Áudio: HTTP ${head.status}`);
          const etag = head.headers.get("etag");
          const modified = head.headers.get("last-modified");
          unchanged = Boolean(
            (etag && etag === cached.headers.get("etag")) ||
            (!etag && modified && modified === cached.headers.get("last-modified") &&
              head.headers.get("content-length") === cached.headers.get("content-length")),
          );
        }
        if (!unchanged) {
          downloadStarted = true;
          port.postMessage({
            status: "downloading", completed, processed, total: urls.length, downloadStarted,
          });
          const response = await fetch(url, { cache: "no-cache" });
          const contentType = response.headers.get("content-type") || "";
          if (!response.ok || response.status !== 200 ||
              !/^(audio\/|video\/mpeg|application\/octet-stream)/i.test(contentType)) {
            throw new Error(`Áudio inválido: HTTP ${response.status}`);
          }
          await cache.put(url, response);
        }
      }
      completed += 1;
    } catch (error) {
      failed += 1;
      console.error("Falha ao salvar prévia offline:", url, error);
    }
    processed += 1;
    port.postMessage({ status: "downloading", completed, processed, total: urls.length, downloadStarted });
  }

  if (online && !failed) {
    const expected = new Set(urls);
    for (const request of await cache.keys()) {
      if (!expected.has(request.url)) await cache.delete(request);
    }
  }
  port.postMessage({
    status: failed ? "error" : "ready", completed, processed, total: urls.length, downloadStarted,
  });
}

self.addEventListener("message", async (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    try {
      await self.skipWaiting();
    } catch {}
    return;
  }
  if (event.data?.type !== "SYNC_AUDIO" || !event.ports[0]) return;
  const port = event.ports[0];
  event.waitUntil(syncAudio(port).catch((error) => {
    console.error("Falha ao sincronizar prévias:", error);
    port.postMessage({ status: "error", completed: 0, total: 0 });
  }).finally(() => port.close()));
});

async function audioResponse(request) {
  const cache = await caches.open(AUDIO_CACHE);
  const cached = await cache.match(request.url);
  if (!cached) return fetch(request);

  const range = request.headers.get("range");
  if (!range) return cached;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!match || (!match[1] && !match[2])) return cached;

  const blob = await cached.blob();
  const size = blob.size;
  let start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  let end = match[1] ? (match[2] ? Number(match[2]) : size - 1) : size - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  end = Math.min(end, size - 1);
  const headers = new Headers(cached.headers);
  headers.delete("Content-Encoding");
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(blob.slice(start, end + 1), { status: 206, headers });
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isAudioUrl(url)) {
    event.respondWith(audioResponse(request));
    return;
  }
  if (url.pathname.startsWith("/@") || url.pathname.startsWith("/src/") ||
      url.pathname.startsWith("/node_modules/") || request.headers.has("range")) return;

  const dataUrl = url.pathname.endsWith("/data/songs.json")
    ? CATALOG_URL
    : url.pathname.endsWith("/data/song-themes.json")
      ? SONG_THEMES_URL
      : null;
  if (dataUrl || request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const target = dataUrl ? dataUrl : new URL("index.html", BASE_URL).href;
      try {
        const response = await fetch(request, { cache: "no-cache" });
        if (response.ok) {
          await cache.put(target, response.clone());
        }
        return response;
      } catch (error) {
        const cached = await cache.match(target, { ignoreVary: true });
        if (cached) return cached;
        throw error;
      }
    })());
    return;
  }

  if (url.pathname.includes("/api/")) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const fallback = await cache.match(request, { ignoreVary: true });
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response.ok || !fallback ? response : fallback;
      } catch (error) {
        if (fallback) return fallback;
        throw error;
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, { ignoreVary: true });
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  })());
});
