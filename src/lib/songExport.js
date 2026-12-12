import { stripRefrainLabel } from "@/components/Lyrics.jsx";
import { songPath } from "@/lib/routes.js";
import { SONG_DOWNLOAD_FORMAT } from "@/lib/songDownloadFormats.js";
import { getSongLyricAuthor, readShowChronological } from "@/lib/songs.js";

function safeFilePart(value) {
  return String(value ?? "musica")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[<>:"/\\|?*]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Texto plano da letra (sem cifras/vozes) para compartilhar. */
export function buildSongLyricsShareText(song) {
  const lines = [];
  const num = String(song.numero).padStart(3, "0");
  lines.push(`${num} - ${song.titulo}`);
  const author = getSongLyricAuthor(song);
  if (author) lines.push(author);
  const performer = String(song.grupo ?? "").trim();
  if (performer) lines.push(performer);
  lines.push("");

  const letra = String(song.letra ?? "").replace(/\r\n/g, "\n").trim();
  const cleanRefrao = stripRefrainLabel(song.refrao);
  const lead = Boolean(song.refraoPrimeiro) && cleanRefrao;
  const repeated =
    Boolean(song.cronologica) && readShowChronological() && cleanRefrao && letra;

  if (lead) {
    lines.push("Refrão");
    lines.push(cleanRefrao);
    lines.push("");
  }

  if (repeated) {
    const stanzas = letra.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
    stanzas.forEach((stanza) => {
      lines.push(stanza);
      lines.push("");
      lines.push("Refrão");
      lines.push(cleanRefrao);
      lines.push("");
    });
  } else if (letra) {
    lines.push(letra);
    if (cleanRefrao && !lead) {
      lines.push("");
      lines.push("Refrão");
      lines.push(cleanRefrao);
    }
  } else if (cleanRefrao && !lead) {
    lines.push("Refrão");
    lines.push(cleanRefrao);
  }

  return lines.join("\n").trim();
}

/** Endereço público da página desta música (para compartilhar). */
export function buildSongShareUrl(song) {
  const path = songPath(song.id);
  if (typeof window === "undefined") return path;
  const base = new URL(import.meta.env.BASE_URL || "/", `${window.location.origin}/`);
  return new URL(path.replace(/^\//, ""), base).href;
}

export function buildSongLyricsShareMessage(song) {
  const text = buildSongLyricsShareText(song);
  const url = buildSongShareUrl(song);
  return url ? `${text}\n\n${url}` : text;
}

export async function shareSongLyrics(song) {
  const text = buildSongLyricsShareText(song);
  const title = song.titulo || "";
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title, text });
      return "shared";
    } catch (error) {
      if (error?.name === "AbortError") return "aborted";
    }
  }
  if (!navigator.clipboard?.writeText) {
    throw new Error("clipboard_unavailable");
  }
  await navigator.clipboard.writeText(text);
  return "copied";
}

async function createSongExportBlob(song, format, meta = {}) {
  if (format === SONG_DOWNLOAD_FORMAT.pptx) {
    const { createProjectionPptxBlob } = await import("@/lib/songProjectionPptx.js");
    return createProjectionPptxBlob(song, meta);
  }

  const { createSongDocumentModel } = await import("@/lib/songDocumentModel.js");
  const model = createSongDocumentModel(song, meta);
  const baseName = safeFilePart(model.title);

  if (format === SONG_DOWNLOAD_FORMAT.docx || format === SONG_DOWNLOAD_FORMAT.gdoc) {
    const { createSingleSongDocxBlob } = await import("@/lib/songDocx.js");
    const blob = await createSingleSongDocxBlob(model);
    const suffix = format === SONG_DOWNLOAD_FORMAT.gdoc ? "-google-docs" : "";
    return { blob, filename: `${baseName}${suffix}.docx` };
  }
  if (format === SONG_DOWNLOAD_FORMAT.odt) {
    const { createSingleSongOdtBlob } = await import("@/lib/songOdt.js");
    const blob = await createSingleSongOdtBlob(model);
    return { blob, filename: `${baseName}.odt` };
  }

  const { createSingleSongPdfDefinition, createPdfBlob } = await import("@/lib/songPdf.js");
  const definition = createSingleSongPdfDefinition(model);
  const blob = await createPdfBlob(definition);
  return { blob, filename: `${baseName}.pdf` };
}

export async function downloadSongFile(song, format = "pdf", meta) {
  const { blob, filename } = await createSongExportBlob(song, format, meta);
  saveBlob(blob, filename);
}

/** Abre o diálogo de impressão do navegador com PDF da música. */
export async function printSongFile(song) {
  const { blob } = await createSongExportBlob(song, SONG_DOWNLOAD_FORMAT.pdf);
  const url = URL.createObjectURL(blob);
  await new Promise((resolve, reject) => {
    const frame = document.createElement("iframe");
    frame.className = "pointer-events-none fixed h-0 w-0 opacity-0";
    frame.setAttribute("aria-hidden", "true");
    frame.src = url;
    const cleanup = () => {
      frame.remove();
      URL.revokeObjectURL(url);
    };
    frame.onload = () => {
      try {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
        window.setTimeout(cleanup, 120_000);
        resolve();
      } catch (error) {
        cleanup();
        reject(error);
      }
    };
    document.body.appendChild(frame);
  });
}

/** @deprecated use downloadSongFile */
export async function downloadSongPdf(song) {
  return downloadSongFile(song, "pdf");
}