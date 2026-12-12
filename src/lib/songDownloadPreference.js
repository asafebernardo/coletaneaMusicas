/** Evita import circular com songDocumentModel → este módulo. */
const DEFAULT_FORMAT = "pdf";
const ALLOWED_FORMATS = new Set(["pdf", "docx", "odt", "gdoc", "pptx"]);

const KEY_NUMBER = "coletanea-song-download-include-number";
const KEY_AUTHOR = "coletanea-song-download-include-author";
const KEY_FORMAT = "coletanea-song-download-format";

function readBool(key, defaultValue) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === "0" || raw === "false") return false;
    if (raw === "1" || raw === "true") return true;
  } catch {
    /* ignore */
  }
  return defaultValue;
}

function writeBool(key, value) {
  try {
    localStorage.setItem(key, value ? "1" : "0");
  } catch {
    /* ignore */
  }
}

export function readIncludeSongNumberInDownload() {
  return readBool(KEY_NUMBER, true);
}

export function writeIncludeSongNumberInDownload(value) {
  writeBool(KEY_NUMBER, Boolean(value));
}

export function readIncludeAuthorInDownload() {
  return readBool(KEY_AUTHOR, true);
}

export function writeIncludeAuthorInDownload(value) {
  writeBool(KEY_AUTHOR, Boolean(value));
}

export function readSongDownloadFormat() {
  try {
    const raw = String(localStorage.getItem(KEY_FORMAT) || "").trim();
    if (ALLOWED_FORMATS.has(raw)) return raw;
  } catch {
    /* ignore */
  }
  return DEFAULT_FORMAT;
}

export function writeSongDownloadFormat(format) {
  try {
    const value = String(format || DEFAULT_FORMAT);
    localStorage.setItem(KEY_FORMAT, ALLOWED_FORMATS.has(value) ? value : DEFAULT_FORMAT);
  } catch {
    /* ignore */
  }
}

export function readSongDownloadMeta() {
  return {
    includeSongNumber: readIncludeSongNumberInDownload(),
    includeAuthor: readIncludeAuthorInDownload(),
  };
}