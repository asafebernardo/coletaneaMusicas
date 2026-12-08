import { APP_VERSION, formatReleaseDate, RELEASES } from "@/data/releases.js";
import PageHeader from "@/components/PageHeader.jsx";

export default function VersionsPage() {
  return (
    <>
      <PageHeader title="Versões" subtitle="Histórico de atualizações do aplicativo" backTo="/mais" backLabel="Voltar para Mais+" />

      <div className="space-y-3 p-4">
        {RELEASES.map((release) => {
          const current = release.versao === APP_VERSION;
          return (
            <section
              key={release.versao}
              aria-label={`Versão ${release.versao}`}
              className="rounded-2xl border border-line bg-paper/60 p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-ink">Versão {release.versao}</h2>
                {current ? (
                  <span className="rounded-full bg-pine px-2 py-0.5 text-[0.6875rem] font-semibold text-white">
                    Atual
                  </span>
                ) : null}
                <span className="ml-auto text-xs text-ink-soft">
                  {formatReleaseDate(release.data)}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-ink">{release.titulo}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-snug text-ink-soft">
                {release.notas.map((nota) => (
                  <li key={nota}>{nota}</li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
