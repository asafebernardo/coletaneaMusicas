import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listSongs, messageForSongError } from "@/api/songs.js";
import { createSongDocumentModel } from "@/lib/songDocumentModel.js";
import { withNumbers } from "@/lib/songs.js";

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

export default function DownloadPage() {
  const [songs, setSongs] = useState([]);
  const [status, setStatus] = useState("loading");
  const [mode, setMode] = useState("song");
  const [songId, setSongId] = useState("");
  const [format, setFormat] = useState("pdf");
  const [preview, setPreview] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState("");
  const selectedSong = useMemo(
    () => songs.find((song) => String(song.id) === songId) ?? null,
    [songId, songs],
  );
  const previewMatches =
    preview &&
    preview.mode === mode &&
    (mode === "collection" ||
      (preview.songId === songId && preview.format === format));

  useEffect(() => {
    let active = true;
    listSongs()
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Não foi possível carregar as músicas.");
        if (!active) return;
        const catalog = withNumbers(data);
        setSongs(catalog);
        setSongId(catalog[0] ? String(catalog[0].id) : "");
        setStatus("ready");
      })
      .catch((loadError) => {
        if (!active) return;
        setError(messageForSongError(loadError));
        setStatus("error");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!preview?.url) return undefined;
    return () => URL.revokeObjectURL(preview.url);
  }, [preview?.url]);

  const chooseMode = (nextMode) => {
    setMode(nextMode);
    setPreview(null);
    setError("");
  };

  const handlePreview = async () => {
    if (mode === "song" && !selectedSong) return;
    setError("");
    setPreview(null);
    setIsGenerating(true);
    try {
      const {
        createCollectionPdfDefinition,
        createPdfBlob,
        createSingleSongPdfDefinition,
      } = await import("@/lib/songPdf.js");
      const models =
        mode === "song"
          ? [createSongDocumentModel(selectedSong)]
          : songs.map(createSongDocumentModel);
      const definition =
        mode === "song"
          ? createSingleSongPdfDefinition(models[0])
          : createCollectionPdfDefinition(models);
      const blob = await createPdfBlob(definition);
      const url = URL.createObjectURL(blob);
      setPreview({
        mode,
        songId: mode === "song" ? songId : null,
        format: mode === "song" ? format : null,
        models,
        blob,
        url,
      });
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? `Não foi possível gerar a prévia: ${generationError.message}`
          : "Não foi possível gerar a prévia do documento.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!previewMatches || !preview) {
      setError("Gere a prévia antes de baixar o documento.");
      return;
    }

    setError("");
    setIsDownloading(true);
    try {
      if (mode === "collection") {
        saveBlob(preview.blob, "Coletanea-de-Louvor.pdf");
      } else if (format === "pdf") {
        saveBlob(preview.blob, `${safeFilePart(preview.models[0].title)}.pdf`);
      } else {
        const { createSingleSongDocxBlob } = await import("@/lib/songDocx.js");
        const blob = await createSingleSongDocxBlob(preview.models[0]);
        saveBlob(blob, `${safeFilePart(preview.models[0].title)}.docx`);
      }
    } catch (downloadError) {
      setError(
        downloadError instanceof Error
          ? `Não foi possível preparar o download: ${downloadError.message}`
          : "Não foi possível preparar o download.",
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-pine-dark bg-pine px-4 text-white shadow-sm landscape-mobile:h-11">
        <Link
          to="/admin"
          aria-label="Voltar para Admin"
          className="-ml-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8"
        >
          <span aria-hidden className="text-xl leading-none">
            ‹
          </span>
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-lg font-semibold leading-tight text-white landscape-mobile:text-base">
          Download
        </h1>
      </header>

      <div className="space-y-4 p-4">
        <div className="grid grid-cols-2 rounded-xl border border-line bg-paper p-0.5">
          <button
            type="button"
            aria-pressed={mode === "song"}
            onClick={() => chooseMode("song")}
            className={`min-h-10 rounded-lg px-2 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
              mode === "song" ? "bg-card text-ink shadow-sm" : "text-ink-soft hover:text-ink"
            }`}
          >
            Baixar música
          </button>
          <button
            type="button"
            aria-pressed={mode === "collection"}
            onClick={() => chooseMode("collection")}
            className={`min-h-10 rounded-lg px-2 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
              mode === "collection"
                ? "bg-card text-ink shadow-sm"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            Baixar coletânea
          </button>
        </div>

        {status === "loading" ? (
          <div className="h-20 animate-pulse rounded-2xl bg-paper" aria-label="Carregando músicas" />
        ) : status === "error" ? (
          <p role="alert" className="rounded-xl bg-danger-soft p-3 text-sm text-danger">
            {error}
          </p>
        ) : songs.length === 0 ? (
          <p className="rounded-xl border border-line p-4 text-sm text-ink-soft">
            Não há músicas disponíveis para baixar.
          </p>
        ) : (
          <>
            <section className="space-y-4 rounded-2xl border border-line bg-paper/60 p-4">
              {mode === "song" ? (
                <>
                  <div>
                    <label
                      htmlFor="download-song"
                      className="mb-1.5 block text-sm font-semibold text-ink"
                    >
                      1. Baixar uma música
                    </label>
                    <select
                      id="download-song"
                      value={songId}
                      onChange={(event) => {
                        setSongId(event.target.value);
                        setPreview(null);
                        setError("");
                      }}
                      className="h-10 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-pine"
                    >
                      {songs.map((song) => (
                        <option key={song.id} value={song.id}>
                          {String(song.numero).padStart(3, "0")} - {song.titulo}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="mb-1.5 block text-sm font-semibold text-ink">
                      Formato
                    </span>
                    <div className="grid grid-cols-2 rounded-xl border border-line bg-card p-0.5">
                      {[
                        { value: "pdf", label: "PDF" },
                        { value: "docx", label: "Word (.docx)" },
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={format === option.value}
                          onClick={() => {
                            setFormat(option.value);
                            setPreview(null);
                            setError("");
                          }}
                          className={`h-9 rounded-lg px-2 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                            format === option.value
                              ? "bg-paper text-ink shadow-sm"
                              : "text-ink-soft hover:text-ink"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <h2 className="text-sm font-semibold text-ink">
                    1. Baixar Coletânea de Louvor
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                    Todas as músicas em PDF, com índice e numeração de páginas.
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handlePreview}
                  disabled={isGenerating || (mode === "collection" && songs.length === 0)}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-line bg-card px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isGenerating ? "Gerando prévia…" : "Visualizar antes de baixar"}
                </button>
                {previewMatches ? (
                  <button
                    type="button"
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="inline-flex h-10 items-center justify-center rounded-full bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isDownloading
                      ? "Preparando…"
                      : mode === "collection"
                        ? "Baixar PDF"
                        : format === "pdf"
                          ? "Baixar PDF"
                          : "Baixar Word"}
                  </button>
                ) : null}
              </div>
            </section>

            {error ? (
              <p role="alert" className="rounded-xl bg-danger-soft p-3 text-sm text-danger">
                {error}
              </p>
            ) : null}

            {previewMatches ? (
              <section className="space-y-2">
                <div>
                  <h2 className="text-sm font-semibold text-ink">Pré-visualização</h2>
                  {mode === "song" && format === "docx" ? (
                    <p className="mt-0.5 text-xs text-ink-soft">
                      Prévia do conteúdo e da paginação. O arquivo será baixado em Word.
                    </p>
                  ) : null}
                </div>
                <iframe
                  title="Pré-visualização do documento PDF"
                  src={preview.url}
                  className="h-[65dvh] w-full rounded-xl border border-line bg-white"
                />
              </section>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
