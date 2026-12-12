import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import CommunityQrScannerDialog from "@/components/CommunityQrScannerDialog.jsx";
import { useI18n } from "@/lib/i18n.js";
import { useCommunitySwitcher } from "@/lib/useCommunitySwitcher.js";

export default function ConnectCommunityDialog({ onClose }) {
  const { t } = useI18n();
  const {
    active,
    query,
    setQuery,
    searchError,
    searchMessage,
    downloadError,
    download,
    scanning,
    setScanning,
    cameraError,
    setCameraError,
    communities,
    startQrScan,
    videoRef,
    openCommunity,
    cancelDownload,
    onSearch,
  } = useCommunitySwitcher();
  const startedWithId = useRef(active.id);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      if (scanning) {
        setScanning(false);
        return;
      }
      if (download) return;
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [download, onClose, scanning, setScanning]);

  useEffect(() => {
    if (!download && active.id !== startedWithId.current) onClose();
  }, [active.id, download, onClose]);

  const busy = Boolean(download) || scanning;

  const close = () => {
    if (download) return;
    if (scanning) setScanning(false);
    onClose();
  };

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-4"
        role="presentation"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="conectar-comunidade-titulo"
          className="flex max-h-[min(36rem,85vh)] w-full max-w-sm flex-col rounded-2xl border border-line bg-card text-ink shadow-2xl"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex shrink-0 items-start gap-3 px-4 pt-4">
            <div className="min-w-0 flex-1">
              <h2 id="conectar-comunidade-titulo" className="text-base font-semibold text-ink">
                {t("Conectar comunidade")}
              </h2>
              <p className="mt-0.5 text-xs text-ink-soft">
                {t("Use o código, o QR Code ou uma comunidade salva.")}
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              disabled={Boolean(download)}
              aria-label={t("Fechar")}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-paper hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
            >
              <CloseIcon />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          {download ? (
            <div className="mt-4" aria-live="polite">
              <p className="truncate text-sm font-semibold text-ink">
                {t("Abrindo {name}", { name: download.nome })}
              </p>
              <p className="mt-0.5 text-xs text-ink-soft">{t(download.label)}</p>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-paper"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={download.progress}
                aria-label={t(download.label)}
              >
                <div
                  className="h-full rounded-full bg-pine transition-[width] duration-200 ease-out"
                  style={{ width: `${download.progress}%` }}
                />
              </div>
              <button
                type="button"
                onClick={cancelDownload}
                className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-xl border border-line px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
              >
                {t("Cancelar")}
              </button>
            </div>
          ) : (
            <>
              <form onSubmit={onSearch} className="mt-4 flex items-center gap-2">
                <label htmlFor="conectar-codigo" className="sr-only">{t("Código da comunidade")}</label>
                <input
                  id="conectar-codigo"
                  className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 font-mono text-sm uppercase tracking-[0.14em] text-ink placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
                  value={query}
                  onChange={(event) => setQuery(event.target.value.toUpperCase())}
                  placeholder={t("Código da comunidade")}
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={40}
                  disabled={busy}
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
                >
                  {t("Buscar")}
                </button>
              </form>

              <div className="mt-4 flex items-center gap-3" aria-hidden>
                <span className="h-px flex-1 bg-line" />
                <span className="text-[0.625rem] font-semibold uppercase tracking-wide text-ink-soft">{t("ou")}</span>
                <span className="h-px flex-1 bg-line" />
              </div>

              <button
                type="button"
                onClick={() => void startQrScan()}
                disabled={busy}
                className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line bg-paper px-4 text-sm font-medium text-ink hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
              >
                <QrCodeIcon />
                {t("Ler QR Code")}
              </button>

              {communities.length > 0 ? (
                <>
                  <div className="mt-4 flex items-center gap-3" aria-hidden>
                    <span className="h-px flex-1 bg-line" />
                    <span className="text-[0.625rem] font-semibold uppercase tracking-wide text-ink-soft">{t("ou")}</span>
                    <span className="h-px flex-1 bg-line" />
                  </div>
                  <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-ink-soft">
                    {t("Salvas neste aparelho")}
                  </h3>
                  <ul className="mt-1">
                    {communities.map((community) => {
                      const isActive = community.id === active.id;
                      const body = (
                        <>
                          <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{community.nome}</span>
                          {isActive ? null : (
                            <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-medium text-pine">
                              {t("Acessar")}
                              <span aria-hidden className="text-lg leading-none">›</span>
                            </span>
                          )}
                        </>
                      );
                      return (
                        <li key={community.id} className="border-b border-line/80 last:border-b-0">
                          {isActive ? (
                            <div className="flex min-h-11 w-full items-center justify-between gap-3 py-2 text-left">
                              {body}
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void openCommunity(community)}
                              disabled={busy}
                              className="flex min-h-11 w-full items-center justify-between gap-3 py-2 text-left hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
                            >
                              {body}
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </>
              ) : null}
            </>
          )}

          {cameraError ? (
            <p role="alert" className="mt-3 rounded-xl border border-danger/35 bg-danger-soft px-3 py-2 text-center text-sm font-semibold leading-snug text-danger">
              {t(cameraError)}
            </p>
          ) : null}
          {searchError ? <p role="alert" className="mt-3 text-sm text-danger">{t(searchError)}</p> : null}
          {searchMessage ? <p role="status" className="mt-3 text-sm text-ink">{t(searchMessage)}</p> : null}
          {downloadError ? <p role="alert" className="mt-3 text-sm text-danger">{t(downloadError)}</p> : null}
          </div>
        </div>
      </div>
      <CommunityQrScannerDialog
        open={scanning}
        videoRef={videoRef}
        onClose={() => {
          setScanning(false);
          setCameraError("");
        }}
      />
    </>,
    document.body,
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function QrCodeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="7" height="7" rx="1.2" />
      <rect x="14" y="3" width="7" height="7" rx="1.2" />
      <rect x="3" y="14" width="7" height="7" rx="1.2" />
      <path d="M14 14h2.5v2.5H14zM18.5 14H21M14 18.5V21M18.5 18.5H21V21h-2.5" />
    </svg>
  );
}
