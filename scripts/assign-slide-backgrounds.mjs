import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const songsPath = path.join(root, "data", "songs.json");
const imageDir = path.join(root, "data", "projecoes");
const mapPath = path.join(root, "src", "data", "slideBackgrounds.json");
const dryRun = process.argv.includes("--dry");

const THEMES = [
  { id: "communion", weight: 12, query: "bread and wine communion table candle dark", keys: ["ceia", "calice", "vinho", "santa ceia"] },
  { id: "exodus", weight: 12, query: "ancient wooden door night lantern", keys: ["exodo", "cordeiro foi cortado"] },
  { id: "nativity", weight: 12, query: "christmas star night sky manger warm light", keys: ["natal", "belem", "manjedoura", "presepio", "vinde adoremos", "nasceu"] },
  { id: "palm", weight: 11, query: "palm branches road sunlight jerusalem", keys: ["hosana", "palmas"] },
  { id: "cross-blood", weight: 12, query: "wooden cross hill sunset silhouette", keys: ["pregado na cruz", "calvario", "coberto de sangue", "homem deus"] },
  { id: "lion", weight: 11, query: "lion golden light savanna", keys: ["leao", "juda"] },
  { id: "lamb", weight: 10, query: "white lamb green meadow soft light", keys: ["cordeiro"] },
  { id: "resurrection", weight: 11, query: "empty stone tomb sunrise garden", keys: ["ressurrei", "ressuscit", "venceu a morte"] },
  { id: "coming", weight: 10, query: "bright clouds sky light breaking", keys: ["maranata", "nao tardara", "voltara", "filho do homem", "vem me buscar", "em breve"] },
  { id: "throne", weight: 10, query: "golden light throne heavenly clouds", keys: ["trono"] },
  { id: "shepherd", weight: 11, query: "shepherd sheep green pasture sunrise", keys: ["pastor", "ovelha", "rebanho", "nada ira me faltar"] },
  { id: "stars", weight: 10, query: "night sky stars milky way", keys: ["estrelas", "estrela"] },
  { id: "waves", weight: 10, query: "ocean waves sunlight boat", keys: ["ondas do mar", "ondas", "sobre as ondas"] },
  { id: "mountain", weight: 9, query: "mountain sunrise mist", keys: ["montanha", "montes", "monte", "siao"] },
  { id: "harvest", weight: 10, query: "golden wheat field harvest sunset", keys: ["colheita", "ceifad", "seara", "campos"] },
  { id: "bible", weight: 10, query: "open bible warm light wooden table", keys: ["biblia", "escritura", "palavra de deus"] },
  { id: "potter", weight: 10, query: "clay pot potter hands warm light", keys: ["oleiro", "vaso"] },
  { id: "angel", weight: 9, query: "soft clouds light rays sky", keys: ["anjo", "anjos"] },
  { id: "creation", weight: 8, query: "earth sunrise ocean mountains from above", keys: ["fez a terra", "criacao", "sol e entardecer", "genesis"] },
  { id: "city", weight: 8, query: "ancient city hill sunrise", keys: ["cidade do nosso deus", "nacoes", "tribos"] },
  { id: "king", weight: 8, query: "golden crown light dark background", keys: ["rei dos reis", "rei", "coroa", "soberano", "majestade", "reino"] },
  { id: "cross", weight: 9, query: "wooden cross sunset hill", keys: ["cruz", "crucif"] },
  { id: "heaven", weight: 7, query: "golden clouds heaven light rays", keys: ["ceu", "paraiso", "celeste", "gloria"] },
  { id: "path", weight: 8, query: "forest path morning light", keys: ["caminho", "estrada", "rumo ao lar"] },
  { id: "door", weight: 8, query: "open wooden door pouring light", keys: ["porta"] },
  { id: "spirit", weight: 7, query: "white dove sky peaceful light", keys: ["espirito santo", "espirito de deus", "pomba"] },
  { id: "peace", weight: 8, query: "calm lake mist sunrise", keys: ["paz", "calmo", "sereno", "tranquilo", "descanso"] },
  { id: "victory", weight: 7, query: "sunrise over hills golden light", keys: ["vitoria", "venceu", "triunfo"] },
  { id: "forgiveness", weight: 8, query: "sunlight through dark forest", keys: ["perdoa", "perdao", "pecado", "confessa", "graca", "misericord"] },
  { id: "prayer", weight: 7, query: "candle light praying hands dark", keys: ["orar", "oracao", "clamor", "profundezas"] },
  { id: "joy", weight: 6, query: "sunrise meadow wildflowers", keys: ["alegria", "alegra", "jubilo", "sorriso", "gozo"] },
  { id: "presence", weight: 7, query: "sunbeam inside quiet church", keys: ["presente", "presenca", "deus esta aqui"] },
  { id: "struggle", weight: 7, query: "storm clouds breaking light landscape", keys: ["guerra", "lutas", "luta", "quebrant"] },
  { id: "savior", weight: 7, query: "sunrise over calm water", keys: ["salvador"] },
  { id: "love", weight: 6, query: "warm sunlight bokeh soft", keys: ["amor", "coracao"] },
  { id: "faith", weight: 6, query: "stained glass church window light", keys: ["fe", "confia", "confiar"] },
  { id: "light", weight: 7, query: "light rays through darkness", keys: ["luz", "trevas", "brilha", "resplande"] },
  { id: "together", weight: 5, query: "church interior candle warm gathering", keys: ["reun", "povo de deus", "igreja", "casa de deus"] },
  { id: "worship", weight: 2, query: "raised hands worship silhouette sunset", keys: ["adorar", "adoracao", "louvor", "cantar", "cantai"] },
];

const FALLBACK = { id: "worship-light", query: "sunrise clouds golden light landscape" };

function fold(text) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

function hits(text, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const end = key.length > 4 ? "" : "([^a-z]|$)";
  const pattern = new RegExp(`(^|[^a-z])${escaped}${end}`, "g");
  return [...text.matchAll(pattern)].length;
}

export function themeForSong(song) {
  const title = fold(song.titulo);
  const lyrics = fold(`${song.letra || ""} ${song.letraVozes || ""} ${song.refrao || ""}`);
  let best = null;
  let bestScore = 0;
  for (const theme of THEMES) {
    let score = 0;
    for (const key of theme.keys) {
      const foldedKey = fold(key);
      score += hits(title, foldedKey) * 5;
      score += hits(lyrics, foldedKey);
    }
    score *= theme.weight;
    if (score > bestScore) {
      bestScore = score;
      best = theme;
    }
  }
  return bestScore > 0 ? best : FALLBACK;
}

function loadKey(envText) {
  const line = envText.split(/\r?\n/).find((item) => item.startsWith("PEXELS_API_KEY="));
  const value = line ? line.slice("PEXELS_API_KEY=".length).trim().replace(/^["']|["']$/g, "") : "";
  if (!value) throw new Error("PEXELS_API_KEY ausente");
  return value;
}

async function searchPexels(query, key) {
  const url = new URL("https://api.pexels.com/v1/search");
  url.searchParams.set("query", query);
  url.searchParams.set("per_page", "80");
  url.searchParams.set("orientation", "landscape");
  let lastStatus = 0;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const response = await fetch(url, { headers: { Authorization: key } });
    lastStatus = response.status;
    if (response.status === 429) {
      await new Promise((resolve) => setTimeout(resolve, 2000 * (attempt + 1)));
      continue;
    }
    if (!response.ok) throw new Error(`pexels_${response.status}`);
    const data = await response.json();
    return Array.isArray(data.photos) ? data.photos : [];
  }
  throw new Error(`pexels_${lastStatus}`);
}

function rankPhotos(photos) {
  const people = /person|people|man|woman|girl|boy|portrait|face|selfie|crowd|wedding/i;
  const landscape = photos.filter((photo) => photo.width >= photo.height);
  const pool = landscape.length ? landscape : photos;
  const clean = pool.filter((photo) => !people.test(photo.alt || ""));
  return clean.length ? clean : pool;
}

async function downloadJpeg(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`download_${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length < 32 || buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;
  if (buffer.length > 5 * 1024 * 1024) return null;
  return buffer;
}

async function main() {
  const songs = JSON.parse(await readFile(songsPath, "utf8"));
  const groups = new Map();
  for (const song of songs) {
    const theme = themeForSong(song);
    const list = groups.get(theme.query) || [];
    list.push({ song, theme });
    groups.set(theme.query, list);
  }

  if (dryRun) {
    const counts = new Map();
    for (const song of songs) {
      const theme = themeForSong(song);
      counts.set(theme.id, (counts.get(theme.id) || 0) + 1);
    }
    const rows = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    for (const [id, count] of rows) console.log(`${String(count).padStart(3)}  ${id}`);
    console.log(`queries ${groups.size}`);
    return;
  }

  const key = loadKey(await readFile(path.join(root, ".env"), "utf8"));
  await mkdir(imageDir, { recursive: true });
  let existing = {};
  try {
    existing = JSON.parse(await readFile(mapPath, "utf8"));
  } catch {
    existing = {};
  }

  const byPexelsId = new Map();
  for (const item of Object.values(existing)) {
    if (item?.pexelsId && item.file) byPexelsId.set(item.pexelsId, item);
  }

  const cache = new Map();
  const next = { ...existing };
  let saved = 0;
  let reused = 0;

  for (const [query, items] of groups) {
    const pending = items.filter((item) => !next[String(item.song.id)]?.file);
    if (pending.length === 0) continue;
    if (!cache.has(query)) {
      cache.set(query, rankPhotos(await searchPexels(query, key)));
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    const photos = cache.get(query);
    if (!photos.length) {
      console.log(`sem foto: ${query}`);
      continue;
    }
    for (let index = 0; index < items.length; index += 1) {
      const { song, theme } = items[index];
      const id = String(song.id);
      if (next[id]?.file) {
        reused += 1;
        continue;
      }
      const start = index % photos.length;
      let stored = null;
      for (let offset = 0; offset < photos.length; offset += 1) {
        const photo = photos[(start + offset) % photos.length];
        if (byPexelsId.has(photo.id)) {
          stored = { ...byPexelsId.get(photo.id), theme: theme.id, query };
          break;
        }
        const source = photo.src?.large2x || photo.src?.large || photo.src?.original;
        if (!source) continue;
        const buffer = await downloadJpeg(source);
        if (!buffer) continue;
        const hash = createHash("sha256").update(buffer).digest("hex").slice(0, 12);
        const file = `projecao-${hash}.jpg`;
        await writeFile(path.join(imageDir, file), buffer);
        stored = {
          file,
          pexelsId: photo.id,
          photographer: photo.photographer || "",
          pexelsUrl: photo.url || "",
          theme: theme.id,
          query,
        };
        byPexelsId.set(photo.id, stored);
        saved += 1;
        break;
      }
      if (!stored) {
        console.log(`falhou ${song.id} ${song.titulo}`);
        continue;
      }
      next[id] = stored;
      console.log(`${song.id}  ${theme.id}  ${song.titulo}`);
    }
    await writeFile(mapPath, `${JSON.stringify(next, null, 2)}\n`, "utf8");
  }

  await writeFile(mapPath, `${JSON.stringify(next, null, 2)}\n`, "utf8");
  const covered = songs.filter((song) => next[String(song.id)]?.file).length;
  console.log(`musicas ${covered}/${songs.length}  novas ${saved}  ja salvas ${reused}`);
}

const runningDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (runningDirectly) {
  main().catch((error) => {
    console.error(error.message || error);
    process.exitCode = 1;
  });
}
