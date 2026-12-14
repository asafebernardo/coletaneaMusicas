import { APP_VERSION, formatReleaseDate, RELEASES } from "@/data/releases.js";
import PageHeader from "@/components/PageHeader.jsx";
import { useI18n } from "@/lib/i18n.js";

const GROUPS = [
  {
    id: "adicoes-app",
    title: "Adições ao app",
    field: "app",
    intro:
      "Mudanças do Cantavi: interface, PWA, menus, player, projeção, comunidades e ferramentas de administração.",
  },
  {
    id: "adicoes-comunidade",
    title: "Adições à comunidade",
    field: "comunidade",
    intro:
      "Conteúdo da Coletânea de Louvor: músicas, letras, cifras, vozes, prévias de áudio e catálogo.",
  },
];

export default function VersionsPage({ appOnly = false }) {
  const { t } = useI18n();
  const groups = appOnly ? [GROUPS[0]] : GROUPS;
  return (
    <>
      <PageHeader
        title="Versões"
        subtitle={appOnly ? "Histórico de versões do Cantavi" : "Adições ao app e à comunidade, em grupos separados"}
        backTo="/more"
        backLabel="Voltar para Mais+"
      />

      <div className="mx-auto w-full max-w-3xl space-y-8 p-4">
        <p className="text-sm leading-relaxed text-ink-soft">
          {appOnly
            ? t("Histórico das versões publicadas do Cantavi.")
            : t("Histórico das versões publicadas do Cantavi. Cada nota fica no grupo do que ela mudou: o aplicativo ou o conteúdo da Coletânea de Louvor. Quando uma versão trouxe os dois, o mesmo número e a mesma data aparecem nos dois grupos.")}
          {" "}
          {appOnly ? null : t("O versionamento de cada comunidade continua em Admin → Versionamento.")}
        </p>

        <nav aria-label={t("Grupos de notas")} className="flex flex-wrap gap-2">
          {groups.map((group) => (
            <a
              key={group.id}
              href={`#${group.id}`}
              className="rounded-full border border-line bg-paper/60 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-card"
            >
              {t(group.title)}
            </a>
          ))}
        </nav>

        {groups.map((group) => {
          const releases = RELEASES.filter((release) => Array.isArray(release[group.field]) && release[group.field].length);
          return (
            <section key={group.id} id={group.id} aria-labelledby={`${group.id}-titulo`} className="scroll-mt-16 space-y-3">
              <header className="px-1">
                <h2 id={`${group.id}-titulo`} className="text-base font-semibold text-ink">
                  {t(group.title)}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">{t(group.intro)}</p>
              </header>
              {releases.map((release) => (
                <ReleaseCard key={`${group.id}-${release.versao}`} release={release} notes={release[group.field]} t={t} />
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}

function ReleaseCard({ release, notes, t }) {
  const current = release.versao === APP_VERSION;
  return (
    <article
      aria-label={t("Versão {versao}", { versao: release.versao })}
      className="rounded-2xl border border-line bg-paper/60 p-4"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-base font-semibold text-ink">{t("Versão {versao}", { versao: release.versao })}</h3>
        {current ? (
          <span className="rounded-full bg-pine px-2 py-0.5 text-[0.6875rem] font-semibold text-white">
            {t("Atual")}
          </span>
        ) : null}
        <span className="ml-auto text-xs text-ink-soft">{formatReleaseDate(release.data)}</span>
      </div>
      <p className="mt-1 text-sm font-medium text-ink">{t(release.titulo)}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-snug text-ink-soft">
        {notes.map((nota) => (
          <li key={nota}>{t(nota)}</li>
        ))}
      </ul>
    </article>
  );
}
