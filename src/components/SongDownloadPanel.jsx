import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import AdminConfigBadge from "@/components/AdminConfigBadge.jsx";
import { useI18n } from "@/lib/i18n.js";
import {
  formatDownloadOptionLabel,
  visibleSongDownloadFormats,
} from "@/lib/songDownloadFormats.js";
import {
  readIncludeAuthorInDownload,
  readIncludeSongNumberInDownload,
  readSongDownloadFormat,
  writeIncludeAuthorInDownload,
  writeIncludeSongNumberInDownload,
  writeSongDownloadFormat,
} from "@/lib/songDownloadPreference.js";
import { downloadSongFile } from "@/lib/songExport.js";

export default function SongDownloadPanel({ song, canManage = false, onClose, onFeedback }) {
  const { t } = useI18n();
  const formats = useMemo(() => visibleSongDownloadFormats({ adminBypass: canManage }), [canManage]);
  const [format, setFormat] = useState(readSongDownloadFormat);
  const [formatMenuOpen, setFormatMenuOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState({ top: 0, left: 0, width: 0 });
  const [includeSongNumber, setIncludeSongNumber] = useState(readIncludeSongNumberInDownload);
  const [includeAuthor, setIncludeAuthor] = useState(readIncludeAuthorInDownload);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const formatButtonRef = useRef(null);
  const formatMenuId = useId();

  const selectedFormat = formats.find((item) => item.id === format) ?? formats[0];

  const updateMenuPosition = () => {
    const node = formatButtonRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const width = rect.width;
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
    const top = rect.bottom + 6;
    setMenuStyle({ top, left, width });
  };

  useEffect(() => {
    if (selectedFormat && format !== selectedFormat.id) setFormat(selectedFormat.id);
  }, [selectedFormat, format]);

  useLayoutEffect(() => {
    if (!formatMenuOpen) return undefined;
    updateMenuPosition();
    const onLayout = () => updateMenuPosition();
    window.addEventListener("resize", onLayout);
    window.addEventListener("scroll", onLayout, true);
    return () => {
      window.removeEventListener("resize", onLayout);
      window.removeEventListener("scroll", onLayout, true);
    };
  }, [formatMenuOpen]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      if (formatMenuOpen) {
        setFormatMenuOpen(false);
        return;
      }
      onClose();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [formatMenuOpen, onClose]);

  useEffect(() => {
    if (!formatMenuOpen) return undefined;
    const onPointer = (event) => {
      const target = event.target;
      if (formatButtonRef.current?.contains(target)) return;
      if (target instanceof Element && target.closest("[data-song-download-format-menu]")) return;
      setFormatMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [formatMenuOpen]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const handleDownload = async () => {
    if (!selectedFormat) {
      setError(t("Selecione o formato."));
      return;
    }
    setError("");
    setDownloading(true);
    try {
      const meta = { includeSongNumber, includeAuthor };
      writeIncludeSongNumberInDownload(includeSongNumber);
      writeIncludeAuthorInDownload(includeAuthor);
      writeSongDownloadFormat(selectedFormat.id);
      await downloadSongFile(song, selectedFormat.id, meta);
      onFeedback?.(t("Download iniciado."));
      onClose();
    } catch {
      setError(t("Não foi possível baixar a música."));
    } finally {
      setDownloading(false);
    }
  };

  const title = `${String(song.numero).padStart(3, "0")} — ${song.titulo}`;

  const formatMenu =
    formatMenuOpen && selectedFormat
      ? createPortal(
          <div
            id={formatMenuId}
            data-song-download-format-menu=""
            role="menu"
            className="menu-drop fixed z-[120] border-b border-l border-line bg-card py-1 text-ink"
            style={{ top: menuStyle.top, left: menuStyle.left, width: menuStyle.width }}
          >
            {formats.map((option) => (
              <button
                key={option.id}
                type="button"
                role="menuitem"
                className={`flex h-10 w-full min-w-0 items-center gap-2 px-3 text-left text-sm hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                  option.id === selectedFormat.id ? "bg-paper text-ink" : "text-ink"
                }`}
                onClick={() => {
                  setFormat(option.id);
                  setFormatMenuOpen(false);
                  setError("");
                }}
              >
                <span className="min-w-0 flex-1 truncate">{formatDownloadOptionLabel(option, t)}</span>
                {option.adminOnly && canManage ? <AdminConfigBadge /> : null}
              </button>
            ))}
          </div>,
          document.body,
        )
      : null;

  return createPortal(
    <>
      {formatMenu}
      <div
        className="fixed inset-0 z-[110] flex items-end justify-center bg-black/55 p-4 sm:items-center"
        role="presentation"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="song-download-title"
          className="flex w-full max-w-md flex-col rounded-2xl border border-line bg-card text-ink shadow-2xl"
          onClick={(event) => event.stopPropagation()}
        >
          <header className="flex shrink-0 items-start gap-3 border-b border-line px-4 py-3">
            <div className="min-w-0 flex-1">
              <h2 id="song-download-title" className="text-base font-semibold text-ink">
                {t("Download")}
              </h2>
              <p className="mt-0.5 truncate text-xs text-ink-soft">{title}</p>
            </div>
            <button
              type="button"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-paper hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
              aria-label={t("Fechar")}
              onClick={onClose}
            >
              <CloseIcon />
            </button>
          </header>

          <div className="space-y-4 px-4 py-4">
            <SettingRow
              title={t("Formato")}
              description={t("Escolha em qual formato salvar o arquivo.")}
              stacked
              control={
                <button
                  ref={formatButtonRef}
                  type="button"
                  className="inline-flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-line bg-card px-2.5 text-xs font-semibold text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-50"
                  aria-expanded={formatMenuOpen}
                  aria-haspopup="menu"
                  aria-controls={formatMenuOpen ? formatMenuId : undefined}
                  disabled={downloading}
                  onClick={() => setFormatMenuOpen((open) => !open)}
                >
                  <span className="truncate">
                    {selectedFormat ? formatDownloadOptionLabel(selectedFormat, t) : "—"}
                  </span>
                  <span aria-hidden className="text-ink-soft">
                    ▾
                  </span>
                </button>
              }
            />

            <SettingRow
              title={t("Número da música")}
              description={t("Inclui o número da coletânea no título do arquivo.")}
              control={
                <SettingSwitch
                  ariaLabel={t("Número da música")}
                  disabled={downloading}
                  pressed={includeSongNumber}
                  onToggle={() => {
                    setIncludeSongNumber((value) => !value);
                    setError("");
                  }}
                />
              }
            />

            <SettingRow
              title={t("Autor")}
              description={t("Inclui o nome do autor abaixo do título no arquivo.")}
              control={
                <SettingSwitch
                  ariaLabel={t("Autor")}
                  disabled={downloading}
                  pressed={includeAuthor}
                  onToggle={() => {
                    setIncludeAuthor((value) => !value);
                    setError("");
                  }}
                />
              }
            />

            {error ? (
              <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">
                {error}
              </p>
            ) : null}
          </div>

          <footer className="shrink-0 border-t border-line px-4 py-3">
            <button
              type="button"
              disabled={downloading || !selectedFormat}
              onClick={handleDownload}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-pine text-sm font-semibold text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-60"
            >
              {downloading ? null : <DownloadIcon />}
              {downloading ? t("Preparando download…") : t("Baixar")}
            </button>
          </footer>
        </div>
      </div>
    </>,
    document.body,
  );
}

function SettingRow({ title, description, control, stacked = false }) {
  if (stacked) {
    return (
      <section className="space-y-2">
        <div>
          <h3 className="text-sm font-semibold text-ink">{title}</h3>
          {description ? <p className="mt-0.5 text-xs leading-snug text-ink-soft">{description}</p> : null}
        </div>
        {control}
      </section>
    );
  }
  return (
    <section className="flex items-center justify-between gap-3">
      <div className="min-w-0 flex-1 pr-2">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        {description ? <p className="mt-0.5 text-xs leading-snug text-ink-soft">{description}</p> : null}
      </div>
      <div className="shrink-0 self-center">{control}</div>
    </section>
  );
}

function SettingSwitch({ ariaLabel, disabled = false, pressed, onToggle }) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={ariaLabel}
      aria-checked={pressed}
      disabled={disabled}
      onClick={disabled ? undefined : onToggle}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-line transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-45 ${pressed ? "bg-pine" : "bg-card"}`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full shadow transition-transform ${pressed ? "translate-x-[1.5rem] bg-white" : "translate-x-1 bg-ink-soft"}`}
      />
    </button>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 4v10" />
      <path d="m8 11 4 4 4-4" />
      <path d="M5 20h14" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}