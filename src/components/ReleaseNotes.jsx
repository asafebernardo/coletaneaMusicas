import { APP_VERSION, formatReleaseDate, RELEASES } from "@/data/releases.js";
import { useI18n } from "@/lib/i18n.js";
import { useShowVersionNotes } from "@/lib/versionsPreference.js";

/**
 * Notas de uma das duas histórias publicadas: o app Cantavi ou a Coletânea de Louvor.
 * field é "app" ou "comunidade".
 */
export default function ReleaseNotes({ field }) {
  const { t } = useI18n();
  const showNotes = useShowVersionNotes();
  if (!showNotes) return null;

  const releases = RELEASES.filter(
    (release) => Array.isArray(release[field]) && release[field].length,
  );

  return (
    <section aria-labelledby={`notas-${field}`} className="mx-auto w-full max-w-5xl space-y-3 px-5 pb-10 pt-2 sm:px-8">
      <h2 id={`notas-${field}`} className="text-base font-semibold text-ink">
        {t("Notas de versão")}
      </h2>
      {releases.map((release) => (
        <ReleaseCard key={release.versao} release={release} notes={release[field]} t={t} />
      ))}
    </section>
  );
}

function ReleaseCard({ release, notes, t }) {
  const current = release.versao === APP_VERSION;
  return (
    <article aria-label={`Versão ${release.versao}`} className="rounded-2xl border border-line bg-paper/60 p-4 text-left">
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
