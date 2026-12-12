import { splitLyrics, stripRefrainLabel } from "@/components/Lyrics.jsx";
import { readShowChronological } from "@/lib/songs.js";

function extractSongParts(song) {
  const embedded = splitLyrics(song.letra || "");
  const storedRefrao = stripRefrainLabel(song.refrao || "");
  const refrao = storedRefrao || stripRefrainLabel(embedded.refrao || "");
  const baseLetra = storedRefrao ? String(song.letra || "").trim() : embedded.letra;
  const fallbackLetra = baseLetra || String(song.letraVozes || "").trim();
  const verses = fallbackLetra
    ? fallbackLetra.replace(/\r\n/g, "\n").split(/\n{2,}/).map((chunk) => chunk.trim()).filter(Boolean)
    : [];
  return { verses, refrao };
}

function splitChunkByLines(text, maxLines) {
  const clean = String(text ?? "").replace(/\r\n/g, "\n").trim();
  if (!clean) return [];
  if (!maxLines || maxLines <= 0) return [clean];
  const lines = clean.split("\n").map((line) => line.trim()).filter(Boolean);
  if (lines.length <= maxLines) return [clean];
  const chunks = [];
  for (let index = 0; index < lines.length; index += maxLines) {
    chunks.push(lines.slice(index, index + maxLines).join("\n"));
  }
  return chunks;
}

export function buildSlidesFromSong(song, options) {
  const { includeTitleSlide, repeatChorus, maxLinesPerSlide } = options;
  const { verses, refrao } = extractSongParts(song);
  const slides = [];
  let nextId = 1;

  if (includeTitleSlide && song.titulo) {
    slides.push({
      id: `slide-${nextId++}`,
      kind: "capa",
      label: "Capa",
      text: song.titulo,
      subtitle: [song.grupo, song.autor].filter(Boolean).join(" · "),
    });
  }

  const pushRefraoSlides = () => {
    if (!refrao) return;
    splitChunkByLines(refrao, maxLinesPerSlide).forEach((part, index, parts) => {
      slides.push({
        id: `slide-${nextId++}`,
        kind: "refrao",
        label: parts.length > 1 ? `Refrão (${index + 1}/${parts.length})` : "Refrão",
        text: part,
      });
    });
  };

  if (song.refraoPrimeiro && refrao) pushRefraoSlides();

  verses.forEach((verse, verseIndex) => {
    const parts = splitChunkByLines(verse, maxLinesPerSlide);
    parts.forEach((part, partIndex) => {
      const suffix = parts.length > 1 ? ` (${partIndex + 1}/${parts.length})` : "";
      slides.push({
        id: `slide-${nextId++}`,
        kind: "estrofe",
        label: `Estrofe ${verseIndex + 1}${suffix}`,
        text: part,
      });
    });
    if (repeatChorus && refrao) pushRefraoSlides();
    else if (!repeatChorus && !song.refraoPrimeiro && verseIndex === 0 && refrao) pushRefraoSlides();
  });

  if (verses.length === 0 && refrao && !song.refraoPrimeiro) pushRefraoSlides();

  if (slides.length === 0) {
    slides.push({
      id: `slide-${nextId++}`,
      kind: "estrofe",
      label: "Slide 1",
      text: song.titulo || "Adicione a letra para projetar",
    });
  }

  return slides;
}

/** Slides padrão da aba Projeção para exportar (ex.: PowerPoint). */
export function buildDefaultProjectionSlides(song) {
  const repeatChorus = Boolean(song.cronologica) && readShowChronological();
  return buildSlidesFromSong(
    {
      titulo: song.titulo,
      grupo: song.grupo,
      autor: song.autor,
      letra: song.letra,
      refrao: song.refrao,
      letraVozes: song.letraVozes,
      refraoPrimeiro: song.refraoPrimeiro,
    },
    {
      includeTitleSlide: true,
      repeatChorus,
      maxLinesPerSlide: 0,
    },
  );
}