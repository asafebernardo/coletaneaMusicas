/** Identificadores dos formatos no painel de download da música. */
export const SONG_DOWNLOAD_FORMAT = {
  pdf: "pdf",
  docx: "docx",
  odt: "odt",
  gdoc: "gdoc",
  pptx: "pptx",
};

export const SONG_DOWNLOAD_FORMAT_OPTIONS = [
  {
    id: SONG_DOWNLOAD_FORMAT.pdf,
    label: "PDF",
    extension: ".pdf",
    adminOnly: false,
  },
  {
    id: SONG_DOWNLOAD_FORMAT.docx,
    label: "Microsoft Word",
    extension: ".docx",
    adminOnly: false,
  },
  {
    id: SONG_DOWNLOAD_FORMAT.odt,
    label: "LibreOffice",
    extension: ".odt",
    adminOnly: false,
  },
  {
    id: SONG_DOWNLOAD_FORMAT.gdoc,
    label: "Google Docs",
    extension: ".docx",
    adminOnly: false,
  },
  {
    id: SONG_DOWNLOAD_FORMAT.pptx,
    label: "PowerPoint",
    extension: ".pptx",
    adminOnly: true,
  },
];

export function formatDownloadOptionLabel(option, t) {
  return `${t(option.label)}${option.extension}`;
}

export function visibleSongDownloadFormats({ adminBypass = false } = {}) {
  return SONG_DOWNLOAD_FORMAT_OPTIONS.filter((option) => adminBypass || !option.adminOnly);
}