import { APP_DESCRIPTION } from "@/data/appDescription.js";
import { InstallHelp } from "@/components/InstallAppSettings.jsx";
import { useI18n } from "@/lib/i18n.js";
import { useInstallApp } from "@/lib/pwa.js";
import { useIsWebLayout } from "@/lib/webLayout.js";

export default function LandingPage({ onEnterWeb, embedded = false }) {
  const installState = useInstallApp();
  const web = useIsWebLayout();

  if (web) {
    return <WebLanding embedded={embedded} onEnterWeb={onEnterWeb} {...installState} />;
  }

  return <PhoneLanding onEnterWeb={onEnterWeb} {...installState} />;
}

function WebLanding({
  embedded,
  onEnterWeb,
  showInstallHelp,
  installStatus,
  installError,
  isInstalled,
  isMobile,
  install,
}) {
  const { t } = useI18n();
  const logoSrc = `${import.meta.env.BASE_URL || "/"}logo.jpeg`;
  const installLabel = isMobile ? t("Instalar no dispositivo") : t("Instalar no computador");
  const canShowInstall = !isInstalled;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-paper">
      {embedded ? null : (
        <header className="flex shrink-0 items-center gap-3 border-b border-line bg-card px-8 py-4">
          <img
            src={logoSrc}
            alt=""
            className="h-11 w-11 rounded-xl border border-line bg-white object-cover"
          />
          <div className="min-w-0 text-left">
            <p className="truncate text-sm font-semibold text-ink">Cantavi</p>
            <p className="text-xs text-ink-soft">{t("Versão {versao}", { versao: APP_DESCRIPTION.versao })}</p>
          </div>
        </header>
      )}

      <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-8 py-10">
        <div className="w-full max-w-3xl">
          <img
            src={logoSrc}
          alt="Logo Cantavi"
            className="h-16 w-16 rounded-2xl border border-line bg-white object-cover shadow-sm"
          />
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-ink">Cantavi</h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-soft">
            {t("Letras, cifras e áudio para bandas e músicos.")}{" "}
            {canShowInstall
              ? t("No computador, use o site nesta janela ou instale para abrir como um aplicativo.")
              : t("No computador, continue nesta janela.")}
          </p>
          <p className="mt-2 text-xs text-ink-soft">Versão {APP_DESCRIPTION.versao}</p>

          <div className={`mt-8 grid gap-4 ${canShowInstall ? "grid-cols-2" : "max-w-md grid-cols-1"}`}>
            <button
              type="button"
              onClick={() => onEnterWeb?.()}
              className="flex flex-col items-start rounded-2xl border border-line bg-card p-6 text-left shadow-sm transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-paper text-pine">
                <GlobeIcon />
              </span>
              <span className="mt-4 text-base font-semibold text-ink">{t("Usar no navegador")}</span>
              <span className="mt-1 text-sm leading-relaxed text-ink-soft">
                {t("Abre o repertório nesta janela, com o menu lateral de Músicas e Mais.")}
              </span>
            </button>

            {canShowInstall ? (
              <button
                type="button"
                onClick={install}
                className="flex flex-col items-start rounded-2xl bg-pine p-6 text-left text-white shadow-sm transition-colors hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                  <DownloadIcon />
                </span>
                <span className="mt-4 text-base font-semibold">{installLabel}</span>
                <span className="mt-1 text-sm leading-relaxed text-white/80">
                  Instala o site para abrir em uma janela própria, com acesso rápido e offline.
                </span>
              </button>
            ) : null}
          </div>

          {canShowInstall && installError ? (
            <p role="alert" className="mt-4 text-sm text-danger">
              {installError}
            </p>
          ) : null}
          {canShowInstall && installStatus ? (
            <p role="status" className="mt-4 text-sm text-ink">
              {installStatus === "accepted"
                ? "Instalação iniciada. Confirme na janela do navegador; esta tela permanecerá aberta."
                : "A instalação foi cancelada. Você pode tentar novamente quando quiser."}
            </p>
          ) : null}
          {canShowInstall && showInstallHelp ? (
            <div
              role="region"
              aria-label="Instruções de instalação"
              className="mt-4 rounded-2xl border border-line bg-card p-4 text-left"
            >
              <InstallHelp isMobile={isMobile} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function PhoneLanding({
  onEnterWeb,
  showInstallHelp,
  installStatus,
  installError,
  isInstalled,
  isMobile,
  install,
}) {
  const { t } = useI18n();
  const logoSrc = `${import.meta.env.BASE_URL || "/"}logo.jpeg`;
  const canShowInstall = !isInstalled;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-8 text-center">
        <img
          src={logoSrc}
          alt="Logo Cantavi"
          className="h-20 w-20 shrink-0 rounded-2xl border border-line bg-white object-cover shadow-sm landscape-mobile:h-14 landscape-mobile:w-14"
        />

        <h2 className="mt-4 text-xl font-semibold text-ink landscape-mobile:mt-2 landscape-mobile:text-lg">
          Cantavi
        </h2>
        <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-ink-soft">
          {t("Letras, cifras e áudio para bandas e músicos.")}
        </p>
        <p className="mt-2 text-xs text-ink-soft">Versão {APP_DESCRIPTION.versao}</p>

        <div className="mt-7 w-full max-w-xs space-y-3 landscape-mobile:mt-4">
          {canShowInstall ? (
            <button
              type="button"
              onClick={install}
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-pine px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              <DownloadIcon />
              <span>{t("Baixar Cantavi")}</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => onEnterWeb?.()}
            className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-line bg-paper px-4 py-3.5 text-sm font-semibold text-ink transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
          >
            <GlobeIcon />
            <span>{t("Continuar")}</span>
          </button>
        </div>

        {installError ? (
          <p role="alert" className="mt-4 w-full max-w-xs text-left text-sm text-danger">
            {installError}
          </p>
        ) : null}
        {installStatus || isInstalled ? (
          <p role="status" className="mt-4 w-full max-w-xs text-left text-sm text-ink">
            {isInstalled || installStatus === "installed"
              ? "O aplicativo já está instalado neste dispositivo."
              : installStatus === "accepted"
                ? "Instalação iniciada. O navegador está baixando e instalando o aplicativo; esta tela permanecerá aberta."
                : "A instalação foi cancelada. Você pode tentar novamente quando quiser."}
          </p>
        ) : null}

        {showInstallHelp ? (
          <div
            role="region"
            aria-label="Instruções de instalação"
            className="mt-5 w-full max-w-xs rounded-2xl border border-line bg-paper/75 p-4 text-left text-xs leading-relaxed text-ink"
          >
            {isInstalled ? (
              <p className="font-medium text-pine">
                O aplicativo já está instalado neste dispositivo. Você pode abri-lo pela tela
                inicial ou clicar em &ldquo;Continuar&rdquo; para usar a versão web.
              </p>
            ) : (
              <InstallHelp isMobile />
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function DownloadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 21h14" />
    </svg>
  );
}

function GlobeIcon() {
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
      <circle cx="12" cy="12" r="9" />
      <path d="M3.6 9h16.8" />
      <path d="M3.6 15h16.8" />
      <path d="M12 3a14.5 14.5 0 0 0 0 18" />
      <path d="M12 3a14.5 14.5 0 0 1 0 18" />
    </svg>
  );
}
