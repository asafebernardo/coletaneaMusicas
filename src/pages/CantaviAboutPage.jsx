import { CANTAVI_ABOUT } from "@/data/appDescription.js";
import { useI18n } from "@/lib/i18n.js";
import PageHeader from "@/components/PageHeader.jsx";
import ReleaseNotes from "@/components/ReleaseNotes.jsx";
import { useMenuBackNavigation } from "@/lib/menuBack.js";
import { useWebApp } from "@/lib/webLayout.js";
import { useShowVersionNotes } from "@/lib/versionsPreference.js";

/**
 * Sobre do aplicativo Cantavi.
 * A versão é a do aplicativo (releases.js), distinta da versão de cada comunidade.
 */
export default function CantaviAboutPage() {
  const { t } = useI18n();
  const web = useWebApp();
  const { backTo, backLabel } = useMenuBackNavigation();
  const logoSrc = `${import.meta.env.BASE_URL || "/"}logo.jpeg`;
  const showVersionNotes = useShowVersionNotes();

  return (
    <>
      <PageHeader
        title="Sobre o Cantavi"
        subtitle={t("Versão {versao}", { versao: CANTAVI_ABOUT.versao })}
        backTo={backTo}
        backLabel={backLabel}
      />
      {web ? <DesktopAbout logoSrc={logoSrc} /> : <PhoneAbout logoSrc={logoSrc} />}
      {showVersionNotes ? <ReleaseNotes field="app" /> : null}
    </>
  );
}

function PhoneAbout({ logoSrc }) {
  const { t } = useI18n();
  const { titulo, versao, subtitulo, aplicativo, comunidades } = CANTAVI_ABOUT;

  return (
    <div className="flex flex-col items-center px-5 py-8 text-center">
      <img
        src={logoSrc}
        alt="Logo Cantavi"
        className="h-20 w-20 shrink-0 rounded-2xl border border-line bg-white object-cover shadow-sm"
      />
      <h2 className="mt-4 text-xl font-semibold text-ink">{titulo}</h2>
      <p className="mt-1 text-xs font-medium text-ink-soft">{t("Versão {versao}", { versao })}</p>

      <div className="mt-8 w-full max-w-sm space-y-4 text-center">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-pine">{t(subtitulo)}</h3>
        <p className="text-sm leading-relaxed text-ink-soft">{t(aplicativo)}</p>
        <p className="text-sm leading-relaxed text-ink-soft">{t(comunidades)}</p>
      </div>
    </div>
  );
}

function DesktopAbout({ logoSrc }) {
  const { t } = useI18n();
  const { titulo, versao, subtitulo, aplicativo, comunidades } = CANTAVI_ABOUT;

  return (
    <div className="mx-auto w-full max-w-5xl px-8 py-8">
      <header className="flex items-center gap-6 border-b border-line pb-8">
        <img
          src={logoSrc}
          alt="Logo Cantavi"
          className="h-24 w-24 shrink-0 rounded-3xl border border-line bg-white object-cover shadow-sm"
        />
        <div className="min-w-0 text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-pine">{t(subtitulo)}</p>
          <h2 className="mt-1 text-3xl font-semibold tracking-tight text-ink">{titulo}</h2>
          <p className="mt-1 text-sm text-ink-soft">{t("Versão {versao}", { versao })}</p>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-[minmax(16rem,0.85fr)_minmax(0,1.15fr)] items-start gap-6">
        <section className="rounded-2xl border border-line bg-paper/50 px-6 py-5 text-left">
          <h3 className="text-lg font-semibold text-ink">{t("O aplicativo")}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t(aplicativo)}</p>
        </section>
        <section className="space-y-4 px-1 pt-1 text-left">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-pine">{t("Comunidades")}</h3>
          <p className="text-sm leading-relaxed text-ink-soft">{t(comunidades)}</p>
        </section>
      </div>
    </div>
  );
}
