import { Link } from "react-router-dom";
import { APP_DESCRIPTION } from "@/data/appDescription.js";
import { useI18n } from "@/lib/i18n.js";
import { useIsWebLayout } from "@/lib/webLayout.js";

const options = [
  { id: "letras", label: "Letras", description: "Consulte as letras das músicas.", to: "/catalog/lyrics" },
  { id: "vozes", label: "Vozes", description: "Encontre músicas com arranjos de vozes.", to: "/catalog/voices" },
  { id: "cifras", label: "Cifras", description: "Consulte as cifras das músicas.", unavailable: "Em breve" },
  { id: "playlists", label: "Playlists", description: "Ouça as músicas e suas melodias.", to: "/previews" },
];

export default function ExperimentalHomePage() {
  const { t } = useI18n();
  const web = useIsWebLayout();
  return (
    <main className="px-4 pb-6 pt-5">
      <div className="text-center">
        <img
          src={`${import.meta.env.BASE_URL || "/"}logo.jpeg`}
          alt="Logo Cantavi"
          className="mx-auto h-20 w-20 rounded-2xl border border-line bg-white object-cover shadow-sm"
        />
        <h1 className="mt-3 text-lg font-semibold text-ink">Cantavi</h1>
        <p className="mt-1 text-xs text-ink-soft">{t("Versão {versao}", { versao: APP_DESCRIPTION.versao })}</p>
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">{t("Letras, cifras e áudio para bandas e músicos.")}</p>
      </div>
      <nav aria-label="Acessos da home" className={`mt-5 grid gap-3 ${web ? "grid-cols-4" : "grid-cols-2"}`}>
        {options.map((option) => {
          const unavailable = option.unavailable;
          const content = (
            <>
              <HomeIcon id={option.id} />
              <span className="mt-2 block text-sm font-semibold">{t(option.label)}</span>
              <span className="mt-1 block text-xs text-ink-soft">{t(option.description)}</span>
              {unavailable ? <span className="mt-2 block text-xs font-medium text-ink-soft">{t(unavailable)}</span> : null}
            </>
          );
          const className = "min-h-32 rounded-2xl border border-line bg-paper p-4 text-left text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";
          return unavailable ? (
            <button key={option.id} type="button" disabled className={`${className} opacity-60`}>
              {content}
            </button>
          ) : (
            <Link key={option.id} to={option.to} className={`${className} hover:bg-card`}>
              {content}
            </Link>
          );
        })}
      </nav>
    </main>
  );
}

function HomeIcon({ id }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6 text-pine" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {id === "letras" ? <><path d="M5 4h14v16H5z" /><path d="M8 8h8M8 12h8M8 16h5" /></> : null}
      {id === "vozes" ? <><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a6 6 0 0 1 12 0v2M17 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 4v2" /></> : null}
      {id === "cifras" ? <><path d="M5 4v16M19 4v16M3 9h18M3 15h18" /></> : null}
      {id === "playlists" ? <><path d="M4 6h10M4 10h10M4 14h6M18 9v9" /><circle cx="15" cy="18" r="3" /></> : null}
    </svg>
  );
}
