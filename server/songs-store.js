import { createReadStream } from "node:fs";
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rename, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { packChordLines, syncChordLines } from "../src/lib/chords.js";
import { fold, normalizeSongCredits, withNumbers } from "../src/lib/songs.js";
import { packLyrics, packVoiceColumns } from "../src/lib/voices.js";
import { categoryOptions } from "../src/lib/categories.js";

/**
 * Catálogo local. Cada música é
 * { id, titulo, letra, refrao, cronologica, refraoPrimeiro, vozesLetra, vozesRefrao, letraVozes, vozesArranjo, cifraLetra, cifraRefrao }.
 * O número não fica gravado: é a posição do título em ordem alfabética.
 * A palavra "Refrão" não faz parte do texto: o app a mostra na leitura.
 * No ICER, MusicaLetra guarda só a letra; o refrão entra nesse campo na integração.
 * Este arquivo não conversa com o ICER.
 */
const serverDir = path.dirname(fileURLToPath(import.meta.url));
const filePath = path.resolve(serverDir, "../data/songs.json");
const categoriesPath = path.resolve(serverDir, "../data/categories.json");
const audiosDir = path.resolve(serverDir, "../data/audios");
const coversDir = path.resolve(serverDir, "../data/capas");
const projectionDir = path.resolve(serverDir, "../data/projecoes");
const MAX_COVER_BYTES = 5 * 1024 * 1024;
const PROJECTION_FILE = /^projecao-[a-f0-9]{12}\.jpg$/i;

const AUDIO_EXTENSIONS = {
  "audio/mpeg": ".mp3",
  "audio/mp3": ".mp3",
  "audio/wav": ".wav",
  "audio/x-wav": ".wav",
  "audio/wave": ".wav",
  "audio/ogg": ".ogg",
  "audio/mp4": ".m4a",
  "audio/x-m4a": ".m4a",
  "audio/aac": ".aac",
  "audio/webm": ".webm",
  "audio/flac": ".flac",
};

const CONTENT_TYPES = {
  ".mp1": "audio/mpeg",
  ".mp2": "audio/mpeg",
  ".mp3": "audio/mpeg",
  ".mpeg": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".m4a": "audio/mp4",
  ".aac": "audio/aac",
  ".webm": "audio/webm",
  ".flac": "audio/flac",
};

async function removeAudioFile(filename) {
  const safe = path.basename(String(filename ?? "").trim());
  if (!safe) return;
  try {
    await unlink(path.join(audiosDir, safe));
  } catch {
    /* ignore missing file */
  }
}

async function removeCoverFile(filename) {
  const safe = path.basename(String(filename ?? "").trim());
  if (!safe) return;
  try {
    await unlink(path.join(coversDir, safe));
  } catch {
    /* ignore missing file */
  }
}

function audioFilename(songId, titulo, ext) {
  const slug = String(titulo ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "musica";
  return `song-${songId}-${slug}${ext}`;
}

function coverFilename(songId, titulo, buffer) {
  const slug = String(titulo ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "musica";
  const hash = createHash("sha256").update(buffer).digest("hex").slice(0, 12);
  return `cover-${songId}-${slug}-${hash}.jpg`;
}

async function renameAudioFile(filename, songId, titulo) {
  const safe = path.basename(String(filename ?? "").trim());
  if (!safe || safe !== filename) throw new Error("audio_invalido");
  const ext = path.extname(safe).toLowerCase();
  const nextFilename = audioFilename(songId, titulo, ext);
  if (safe === nextFilename) return safe;

  const currentPath = path.join(audiosDir, safe);
  const nextPath = path.join(audiosDir, nextFilename);
  await stat(currentPath);
  await rename(currentPath, nextPath);
  return nextFilename;
}

async function renameCoverFile(filename, songId, titulo) {
  const safe = path.basename(String(filename ?? "").trim());
  if (!safe || safe !== filename) throw new Error("capa_invalida");
  const currentPath = path.join(coversDir, safe);
  const contents = await readFile(currentPath);
  const nextFilename = coverFilename(songId, titulo, contents);
  if (safe === nextFilename) return safe;
  const nextPath = path.join(coversDir, nextFilename);
  await rename(currentPath, nextPath);
  return nextFilename;
}

async function saveAudioFromDataUrl(songId, titulo, dataUrl, originalName) {
  const match = String(dataUrl ?? "").match(/^data:([^;,]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) return { error: "audio_invalido" };
  const mime = match[1].toLowerCase().trim();
  const base64 = match[2];
  const rawName = path.basename(String(originalName ?? "").trim()).slice(0, 180);
  const nameExt = path.extname(rawName).toLowerCase();
  const ext =
    (CONTENT_TYPES[nameExt] ? nameExt : "") ||
    AUDIO_EXTENSIONS[mime] ||
    (mime.startsWith("audio/") ? ".mp3" : "");
  if (!ext) return { error: "audio_invalido" };

  const buffer = Buffer.from(base64, "base64");
  if (!buffer.length) return { error: "audio_invalido" };

  await mkdir(audiosDir, { recursive: true });
  const audioArquivo = audioFilename(songId, titulo, ext);
  await writeFile(path.join(audiosDir, audioArquivo), buffer);
  return {
    audioArquivo,
    audioNome: rawName || `demonstracao${ext}`,
  };
}

function coverBufferFromDataUrl(dataUrl) {
  const match = String(dataUrl ?? "").match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) return { error: "capa_invalida" };
  const buffer = Buffer.from(match[1], "base64");
  if (
    !buffer.length ||
    buffer.length > MAX_COVER_BYTES ||
    buffer[0] !== 0xff ||
    buffer[1] !== 0xd8 ||
    buffer[2] !== 0xff
  ) {
    return { error: "capa_invalida" };
  }
  return { buffer };
}

async function saveCoverBuffer(songId, titulo, buffer) {
  await mkdir(coversDir, { recursive: true });
  const capaArquivo = coverFilename(songId, titulo, buffer);
  await writeFile(path.join(coversDir, capaArquivo), buffer);
  return capaArquivo;
}

export async function streamAudioFile(filename, req, res) {
  const safe = path.basename(String(filename ?? "").trim());
  if (!safe || safe !== filename) {
    res.statusCode = 404;
    res.end();
    return;
  }
  const target = path.join(audiosDir, safe);
  let info;
  try {
    info = await stat(target);
  } catch {
    res.statusCode = 404;
    res.end();
    return;
  }
  if (!info.isFile()) {
    res.statusCode = 404;
    res.end();
    return;
  }

  const ext = path.extname(safe).toLowerCase();
  const contentType = CONTENT_TYPES[ext] || "application/octet-stream";
  const total = info.size;
  const range = req.headers?.range;

  res.setHeader("Content-Type", contentType);
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Last-Modified", info.mtime.toUTCString());
  res.setHeader("ETag", `"${info.size.toString(16)}-${Math.floor(info.mtimeMs).toString(16)}"`);

  if (range) {
    const parts = range.replace(/bytes=/, "").split("-");
    const start = Number.parseInt(parts[0], 10);
    const end = parts[1] ? Number.parseInt(parts[1], 10) : total - 1;
    if (Number.isNaN(start) || Number.isNaN(end) || start > end || end >= total) {
      res.statusCode = 416;
      res.setHeader("Content-Range", `bytes */${total}`);
      res.end();
      return;
    }
    res.statusCode = 206;
    res.setHeader("Content-Range", `bytes ${start}-${end}/${total}`);
    res.setHeader("Content-Length", String(end - start + 1));
    createReadStream(target, { start, end }).pipe(res);
    return;
  }

  res.statusCode = 200;
  res.setHeader("Content-Length", String(total));
  createReadStream(target).pipe(res);
}

export async function streamCoverFile(filename, req, res) {
  const safe = path.basename(String(filename ?? "").trim());
  if (!safe || safe !== filename) {
    res.statusCode = 404;
    res.end();
    return;
  }
  const target = path.join(coversDir, safe);
  let info;
  try {
    info = await stat(target);
  } catch {
    res.statusCode = 404;
    res.end();
    return;
  }
  if (!info.isFile()) {
    res.statusCode = 404;
    res.end();
    return;
  }

  res.setHeader("Content-Type", "image/jpeg");
  res.setHeader("Content-Length", String(info.size));
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  createReadStream(target).pipe(res);
}

async function writeProjectionImage(dataUrl) {
  const parsed = coverBufferFromDataUrl(dataUrl);
  if (parsed.error) return { error: "imagem_invalida" };
  await mkdir(projectionDir, { recursive: true });
  const hash = createHash("sha256").update(parsed.buffer).digest("hex").slice(0, 12);
  const file = `projecao-${hash}.jpg`;
  await writeFile(path.join(projectionDir, file), parsed.buffer);
  return { file };
}

export function saveProjectionImage(input) {
  return withLock(() => writeProjectionImage(input?.dataUrl));
}

export async function listProjectionImages() {
  let names = [];
  try {
    names = await readdir(projectionDir);
  } catch {
    return { images: [] };
  }
  const images = [];
  for (const name of names) {
    if (!PROJECTION_FILE.test(name)) continue;
    try {
      const info = await stat(path.join(projectionDir, name));
      if (info.isFile()) images.push({ file: name, mtime: info.mtimeMs });
    } catch {
      /* ignore a file that disappeared while listing */
    }
  }
  images.sort((a, b) => b.mtime - a.mtime);
  return { images: images.map(({ file }) => ({ file })) };
}

export async function streamProjectionImage(filename, req, res) {
  const safe = path.basename(String(filename ?? "").trim());
  if (!safe || safe !== filename || !PROJECTION_FILE.test(safe)) {
    res.statusCode = 404;
    res.end();
    return;
  }
  const target = path.join(projectionDir, safe);
  let info;
  try {
    info = await stat(target);
  } catch {
    res.statusCode = 404;
    res.end();
    return;
  }
  if (!info.isFile()) {
    res.statusCode = 404;
    res.end();
    return;
  }
  res.setHeader("Content-Type", "image/jpeg");
  res.setHeader("Content-Length", String(info.size));
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  createReadStream(target).pipe(res);
}

let queue = Promise.resolve();

function withLock(task) {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function readSongs() {
  const raw = await readFile(filePath, "utf8");
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("songs_invalidas");
  }
  return parsed.map(normalizeSongCredits);
}

async function readCategories() {
  const parsed = JSON.parse(await readFile(categoriesPath, "utf8"));
  const compositores = parsed?.compositores ?? [];
  if (!parsed || !Array.isArray(parsed.autores) || !Array.isArray(compositores) ||
      !Array.isArray(parsed.albuns) || !Array.isArray(parsed.anos) ||
      !parsed.autores.every((item) => typeof item === "string") ||
      !compositores.every((item) => typeof item === "string") ||
      !parsed.anos.every((item) => typeof item === "string") ||
      !parsed.albuns.every((item) =>
        typeof item === "string" || (item && typeof item.nome === "string"))) {
    throw new Error("categorias_invalidas");
  }
  return {
    autores: [...parsed.autores, ...compositores],
    albuns: parsed.albuns.map((item) => typeof item === "string" ? item : item.nome),
    anos: parsed.anos,
  };
}

export function listCategories() {
  return withLock(readCategories);
}

export function createCategory(input) {
  return withLock(async () => {
    const type = input?.tipo;
    const name = typeof input?.nome === "string" ? input.nome.replace(/\s+/g, " ").trim() : "";
    if (!["autores", "albuns", "anos"].includes(type) ||
        !name || name.length > 200 || /[,;]/.test(name) ||
        (type === "anos" && !/^\d{4}$/.test(name))) {
      return { error: "categoria_invalida" };
    }
    const categories = await readCategories();
    const options = categoryOptions(await readSongs(), categories);
    if (options[type].some((item) => fold(item) === fold(name))) return { error: "categoria_duplicada" };
    categories[type].push(name);
    const temporaryPath = `${categoriesPath}.tmp`;
    await writeFile(temporaryPath, `${JSON.stringify(categories, null, 2)}\n`, "utf8");
    await rename(temporaryPath, categoriesPath);
    return { categories };
  });
}

const droppedKeys = [
  "numero",
  "autorId",
  "tema",
  "temaId",
  "anoLancamento",
  "adicionais",
  "banda",
  "vozesSeparadas",
  "vozesTodas",
];

async function writeSongs(songs) {
  const stored = songs.map((song) => {
    const next = normalizeSongCredits(song);
    for (const key of droppedKeys) delete next[key];
    return next;
  });
  await writeFile(filePath, `${JSON.stringify(stored, null, 2)}\n`, "utf8");
}

function presentSongs(songs) {
  return withNumbers(songs);
}

export const META_FIELDS = {
  autor: 200,
  grupo: 200,
  album: 200,
  ano: 4,
  anoPrevia: 4,
  observacoes: 1000,
  capaNome: 180,
};

export function validateSong(input) {
  input = normalizeSongCredits(input ?? {});
  const titulo = String(input?.titulo ?? "").trim();
  const hasColumnInput = input?.vozesTextoLetra != null || input?.vozesTextoRefrao != null;
  const voiceColumns = hasColumnInput
    ? packVoiceColumns({
        verseText: input?.vozesTextoLetra,
        verseMarks: input?.vozesMarcasLetra,
        refrainText: input?.vozesTextoRefrao,
        refrainMarks: input?.vozesMarcasRefrao,
      })
    : null;
  const vozesPack = voiceColumns ?? packLyrics(input?.letraVozes ?? "", input?.vozesArranjo);
  const hasArranjoVoices = Boolean(vozesPack.text);
  const letraRaw = String(input?.letra ?? "").trim() ? input?.letra : vozesPack.text;
  const refraoRaw = String(input?.refrao ?? "").replace(/^(?:refr[aã]o|coro)\s*:?\s*\n+/i, "");
  const letraPack = packLyrics(letraRaw, input?.vozesLetra);
  const refraoPack = packLyrics(refraoRaw, input?.vozesRefrao);
  const letra = letraPack.text;
  const refrao = refraoPack.text;
  const cifraLetra = syncChordLines(letra, packChordLines(letraRaw, input?.cifraLetra));
  const cifraRefrao = syncChordLines(refrao, packChordLines(refraoRaw, input?.cifraRefrao));

  if (!titulo || titulo.length > 200) {
    return { error: "titulo_invalido" };
  }
  if (!letra) {
    return { error: "letra_invalida" };
  }
  const refraoPrimeiro = Boolean(input?.refraoPrimeiro) && Boolean(refrao);
  const cronologica = Boolean(input?.cronologica) && Boolean(refrao);
  const somenteVozes =
    Boolean(input?.somenteVozes) &&
    (hasArranjoVoices || letraPack.marks.length > 0 || refraoPack.marks.length > 0);
  const meta = {};
  for (const [key, max] of Object.entries(META_FIELDS)) {
    const text = String(input?.[key] ?? "")
      .replace(/\s+/g, " ")
      .trim();
    if (text.length > max) return { error: "dados_invalidos" };
    meta[key] = text;
  }
  return {
    value: {
      titulo,
      ...meta,
      letra,
      refrao,
      cronologica,
      refraoPrimeiro,
      somenteVozes,
      vozesLetra: letraPack.marks,
      vozesRefrao: refraoPack.marks,
      ...(hasColumnInput
        ? {
            vozesTextoLetra: voiceColumns.verseText,
            vozesMarcasLetra: voiceColumns.verseMarks,
            vozesTextoRefrao: voiceColumns.refrainText,
            vozesMarcasRefrao: voiceColumns.refrainMarks,
          }
        : {}),
      letraVozes: hasArranjoVoices ? vozesPack.text : "",
      vozesArranjo: hasArranjoVoices ? vozesPack.marks : [],
      cifraLetra,
      cifraRefrao,
    },
  };
}

export function listSongs() {
  return withLock(async () => presentSongs(await readSongs()));
}

export function getSong(id) {
  return withLock(async () => {
    const songs = await presentSongs(await readSongs());
    return songs.find((song) => song.id === id) ?? null;
  });
}

export function createSong(input) {
  return withLock(async () => {
    const songs = await readSongs();
    const checked = validateSong(input);
    if (checked.error) return checked;
    const coverBuffer = input?.capaDataUrl
      ? coverBufferFromDataUrl(input.capaDataUrl)
      : null;
    if (coverBuffer?.error) return coverBuffer;
    const id = songs.reduce((max, song) => Math.max(max, Number(song.id) || 0), 0) + 1;
    let audioArquivo = "";
    let audioNome = "";
    let capaArquivo = "";
    if (input?.audioDataUrl) {
      const savedAudio = await saveAudioFromDataUrl(
        id,
        checked.value.titulo,
        input.audioDataUrl,
        input.audioNome,
      );
      if (savedAudio.error) return savedAudio;
      audioArquivo = savedAudio.audioArquivo;
      audioNome = savedAudio.audioNome;
    }
    if (input?.capaDataUrl) {
      capaArquivo = await saveCoverBuffer(id, checked.value.titulo, coverBuffer.buffer);
    }
    songs.push({ id, ...checked.value, audioArquivo, audioNome, capaArquivo });
    await writeSongs(songs);
    return { song: (await presentSongs(songs)).find((item) => item.id === id) };
  });
}

export function updateSong(id, input) {
  return withLock(async () => {
    const songs = await readSongs();
    const index = songs.findIndex((song) => song.id === id);
    if (index === -1) return { error: "nao_encontrada" };
    const checked = validateSong(input);
    if (checked.error) return checked;
    const coverBuffer = input?.capaDataUrl
      ? coverBufferFromDataUrl(input.capaDataUrl)
      : null;
    if (coverBuffer?.error) return coverBuffer;
    const current = songs[index];
    let audioArquivo = String(current.audioArquivo ?? "").trim();
    let audioNome = String(current.audioNome ?? "").trim();
    let capaArquivo = String(current.capaArquivo ?? "").trim();

    if (input?.audioDataUrl) {
      const savedAudio = await saveAudioFromDataUrl(
        id,
        checked.value.titulo,
        input.audioDataUrl,
        input.audioNome,
      );
      if (savedAudio.error) return savedAudio;
      if (audioArquivo && audioArquivo !== savedAudio.audioArquivo) {
        await removeAudioFile(audioArquivo);
      }
      audioArquivo = savedAudio.audioArquivo;
      audioNome = savedAudio.audioNome;
    } else if (input?.removeAudio) {
      if (audioArquivo) await removeAudioFile(audioArquivo);
      audioArquivo = "";
      audioNome = "";
    } else if (audioArquivo) {
      audioArquivo = await renameAudioFile(audioArquivo, id, checked.value.titulo);
    }

    if (input?.capaDataUrl) {
      const savedCover = await saveCoverBuffer(id, checked.value.titulo, coverBuffer.buffer);
      if (capaArquivo && capaArquivo !== savedCover) {
        await removeCoverFile(capaArquivo);
      }
      capaArquivo = savedCover;
    } else if (input?.removeCapa) {
      if (capaArquivo) await removeCoverFile(capaArquivo);
      capaArquivo = "";
    } else if (capaArquivo) {
      capaArquivo = await renameCoverFile(capaArquivo, id, checked.value.titulo);
    }

    songs[index] = { id, ...checked.value, audioArquivo, audioNome, capaArquivo };
    await writeSongs(songs);
    return { song: (await presentSongs(songs)).find((item) => item.id === id) };
  });
}

export function deleteSong(id) {
  return withLock(async () => {
    const songs = await readSongs();
    const target = songs.find((song) => song.id === id);
    if (!target) return { error: "nao_encontrada" };
    const next = songs.filter((song) => song.id !== id);
    if (target.audioArquivo) {
      await removeAudioFile(target.audioArquivo);
    }
    if (target.capaArquivo) {
      await removeCoverFile(target.capaArquivo);
    }
    await writeSongs(next);
    return { ok: true };
  });
}
