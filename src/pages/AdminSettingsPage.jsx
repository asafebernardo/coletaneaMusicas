import { useState } from "react";
import { Link } from "react-router-dom";
import { useExperimentalHome } from "@/lib/experimentalHome.js";
import {
  readDefaultSongView,
  readShowChronological,
  writeDefaultSongView,
  writeShowChronological,
} from "@/lib/songs.js";

const SONG_VIEWS = [
  { value: "letra", label: "Letra" },
  { value: "vozes", label: "Vozes" },
  { value: "cifra", label: "Cifra" },
];

export default function AdminSettingsPage() {
  const [defaultSongView, setDefaultSongView] = useState(readDefaultSongView);
  const [showChronological, setShowChronological] = useState(readShowChronological);
  const { visible: experimentalHome, setVisible: setExperimentalHome, error: experimentalError } = useExperimentalHome();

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
          Configurações do ADM
        </h1>
      </header>

      <div className="p-4">
        <section className="mb-3 rounded-2xl border border-line bg-paper/60 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-ink">Home experimental</h2>
              <p className="mt-0.5 text-xs text-ink-soft">
                Substitui a lista inicial por atalhos. Disponível apenas na administração local.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-label="Home experimental"
              aria-checked={experimentalHome}
              onClick={() => setExperimentalHome(!experimentalHome)}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-line transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${experimentalHome ? "bg-pine" : "bg-card"}`}
            >
              <span className={`inline-block h-5 w-5 rounded-full shadow transition-transform ${experimentalHome ? "translate-x-[1.5rem] bg-white" : "translate-x-1 bg-ink-soft"}`} />
            </button>
          </div>
          {experimentalError ? <p role="alert" className="mt-3 text-sm text-danger">{experimentalError}</p> : null}
        </section>

        <section className="rounded-2xl border border-line bg-paper/60 p-4">
          <div className="space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-ink">
                Visualização padrão da música
              </h2>
              <p className="mt-0.5 text-xs text-ink-soft">
                Usada ao abrir uma música; opções indisponíveis usam a visualização compatível.
              </p>
            </div>
            <div
              className="grid grid-cols-3 rounded-xl border border-line bg-card p-0.5"
              role="group"
              aria-label="Visualização padrão da música"
            >
              {SONG_VIEWS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={defaultSongView === value}
                  onClick={() => {
                    setDefaultSongView(value);
                    writeDefaultSongView(value);
                  }}
                  className={`h-9 rounded-lg px-2 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                    defaultSongView === value
                      ? "bg-paper text-ink shadow-sm"
                      : "text-ink-soft hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-3 rounded-2xl border border-line bg-paper/60 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-ink">Cronologia</h2>
              <p className="mt-0.5 text-xs text-ink-soft">
                Repetir refrão depois de cada estrofe
              </p>
            </div>
            <div
              className="inline-flex h-9 shrink-0 items-center rounded-full border border-line bg-card p-0.5"
              role="group"
              aria-label="Ordem cronológica"
            >
              <button
                type="button"
                aria-pressed={showChronological}
                onClick={() => {
                  setShowChronological(true);
                  writeShowChronological(true);
                }}
                className={`inline-flex h-8 items-center rounded-full px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                  showChronological
                    ? "bg-pine text-white shadow-sm"
                    : "text-ink-soft hover:text-ink"
                }`}
              >
                Ativada
              </button>
              <button
                type="button"
                aria-pressed={!showChronological}
                onClick={() => {
                  setShowChronological(false);
                  writeShowChronological(false);
                }}
                className={`inline-flex h-8 items-center rounded-full px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                  !showChronological
                    ? "bg-pine text-white shadow-sm"
                    : "text-ink-soft hover:text-ink"
                }`}
              >
                Desativada
              </button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
