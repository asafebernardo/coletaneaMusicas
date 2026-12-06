import { Link } from "react-router-dom";
import { APP_VERSION, formatReleaseDate, RELEASES } from "@/data/releases.js";

export default function VersionsPage() {
  return (
    <>
      <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-pine-dark bg-pine px-4 text-white shadow-sm landscape-mobile:h-11">
        <Link
          to="/mais"
          aria-label="Voltar para Mais+"
          className="-ml-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8"
        >
          <span aria-hidden className="text-xl leading-none">
            ‹
          </span>
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-lg font-semibold leading-tight text-white landscape-mobile:text-base">
          Versões
        </h1>
      </header>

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
