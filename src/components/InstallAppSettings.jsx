import { Link } from "react-router-dom";
import { useI18n } from "@/lib/i18n.js";
import { useInstallApp } from "@/lib/pwa.js";
import { useIsWebLayout } from "@/lib/webLayout.js";

export function InstallHelp({ isMobile, compact = false }) {
  const { t } = useI18n();
  return (
    <div className={compact ? "px-1 text-xs leading-relaxed text-ink" : "text-xs leading-relaxed text-ink"}>
      <p className="font-semibold text-ink">
        {isMobile ? t("Como instalar neste navegador:") : t("Como instalar neste computador:")}
      </p>
      <ol className={`list-decimal space-y-0.5 pl-4 text-ink-soft ${compact ? "" : "space-y-1"}`}>
        {isMobile ? (
          <>
            <li>
              Abra o menu do navegador (<strong className="text-ink">⋮</strong>) ou o ícone na barra
              de endereços.
            </li>
            <li>
              Toque em <strong className="text-ink">Instalar aplicativo</strong> ou{" "}
              <strong className="text-ink">Adicionar à tela inicial</strong>.
            </li>
          </>
        ) : (
          <>
            <li>
              No Chrome ou no Edge, clique no ícone de instalação na barra de endereços ou abra o
              menu (<strong className="text-ink">⋮</strong>).
            </li>
            <li>
              {t("Escolha")} <strong className="text-ink">{t("Instalar Cantavi")}</strong>.
            </li>
          </>
        )}
      </ol>
    </div>
  );
}

export default function InstallAppSettings() {
  const { showInstallHelp, installStatus, installError, isInstalled, isMobile, install } =
    useInstallApp();
  const desktopInstall = useIsWebLayout() && !isMobile;

  return (
    <>
      <div className="space-y-5">
        {isInstalled ? null : (
          <section className="border-b border-line/80 pb-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-ink">Aplicativo (PWA)</h2>
                <p className="mt-0.5 text-xs text-ink-soft">
                  {desktopInstall
                    ? "Instale a coletânea no computador para abrir como um aplicativo, com acesso rápido e offline"
                    : "Instale a coletânea no seu dispositivo para acesso rápido e offline"}
                </p>
              </div>
              <button
                type="button"
                onClick={install}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-pine px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
              >
                <InstallIcon />
                {desktopInstall ? "Instalar no computador" : "Instalar"}
              </button>
            </div>

            {showInstallHelp ? (
              <div className="mt-3">
                <InstallHelp isMobile={!desktopInstall} />
              </div>
            ) : null}
          </section>
        )}

        {installError ? (
          <p role="alert" className="text-sm text-danger">
            {installError}
          </p>
        ) : null}
        {installStatus && !isInstalled ? (
          <p role="status" className="text-sm text-ink">
            {installStatus === "accepted"
              ? "Instalação iniciada. O navegador está baixando e instalando o aplicativo; esta tela permanecerá aberta."
              : "A instalação foi cancelada. Você pode tentar novamente quando quiser."}
          </p>
        ) : null}

        <section>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-ink">Escolher como acessar</h2>
              <p className="mt-0.5 text-xs text-ink-soft">
                Volte à tela inicial para continuar pela web ou baixar o aplicativo.
              </p>
            </div>
            <Link
              to="/start"
              className="inline-flex h-9 shrink-0 items-center rounded-full bg-pine px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              Escolher
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}

function InstallIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 3v9.5" />
      <path d="m6.5 9 3.5 3.5L13.5 9" />
      <path d="M4 16.5h12" />
    </svg>
  );
}
