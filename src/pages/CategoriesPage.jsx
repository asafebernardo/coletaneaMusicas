import { Link } from "react-router-dom";
import BetaBadge from "@/components/BetaBadge.jsx";
import { useBetaFeatures } from "@/lib/betaFeatures.js";
import { canManageSongs } from "@/lib/songs.js";
import { useVersionsPreference } from "@/lib/versionsPreference.js";

const ADMIN_OPTION = {
  id: "admin",
  label: "Admin",
  description: "Ferramentas temporárias de administração",
  to: "/admin",
  icon: AdminIcon,
};

const MORE_OPTIONS = [
  {
    id: "categorias",
    label: "Categorias",
    description: "Músicas por autor, compositor, álbum e ano",
    to: "/categorias",
    icon: CollectionIcon,
    beta: true,
  },
  {
    id: "compartilhamento",
    label: "Compartilhamento",
    description: "Compartilhe o app, favoritos e configurações",
    to: "/compartilhamento",
    icon: ShareIcon,
    beta: true,
  },
  {
    id: "configuracoes",
    label: "Configurações",
    description: "Tema e cores do aplicativo",
    to: "/configuracoes",
    icon: SettingsIcon,
  },
  {
    id: "favoritos",
    label: "Favoritos",
    description: "Músicas que você marcou como favoritas",
    to: "/favoritos",
    icon: StarIcon,
  },
  {
    id: "informacoes",
    label: "Informações",
    description: "Sobre a coletânea e o aplicativo",
    to: "/sobre",
    icon: InfoIcon,
  },
  {
    id: "previsualizacao",
    label: "Playlists",
    description: "Músicas para ouvir e conhecer as melodias",
    to: "/previsualizacao",
    icon: MusicIcon,
    beta: true,
  },
  {
    id: "temas",
    label: "Temas",
    description: "Organize músicas em listas próprias",
    to: "/temas",
    icon: CollectionIcon,
    beta: true,
  },
  {
    id: "versoes",
    label: "Versões",
    description: "Histórico de atualizações do aplicativo",
    to: "/versoes",
    icon: VersionIcon,
  },
];

const ICON_COLORS = {
  admin: "text-danger",
  categorias: "text-pine",
  compartilhamento: "text-cyan-500",
  configuracoes: "text-violet-500",
  favoritos: "text-amber-400",
  informacoes: "text-voice-men",
  previsualizacao: "text-voice-women",
  temas: "text-orange-500",
  versoes: "text-emerald-500",
};

export default function CategoriesPage() {
  const canManage = canManageSongs();
  const { visible: showBeta, features, error: betaError } = useBetaFeatures();
  const { visible: showVersions, error: versionsError } = useVersionsPreference();
  const availableOptions = MORE_OPTIONS.filter((option) =>
    (option.id !== "versoes" || showVersions) && (!option.beta || (showBeta && features[option.id])));
  const options = canManage
    ? [ADMIN_OPTION, ...availableOptions]
    : availableOptions;

  return (
    <>
      <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-pine-dark bg-pine px-4 text-white shadow-sm landscape-mobile:h-11">
        <Link
          to="/"
          aria-label="Voltar para a lista de músicas"
          className="-ml-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8"
        >
          <span aria-hidden className="text-xl leading-none">
            ‹
          </span>
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-lg font-semibold leading-tight text-white landscape-mobile:text-base">
          Mais+
        </h1>
      </header>

      {betaError ? <p role="alert" className="px-4 py-2 text-sm text-danger">{betaError}</p> : null}
      {versionsError ? <p role="alert" className="px-4 py-2 text-sm text-danger">{versionsError}</p> : null}
      <ul>
        {options.map((option) => {
          const Icon = option.icon;
          return (
            <li key={option.id} className="border-b border-line/80 last:border-b-0">
              <Link
                to={option.to}
                className="flex min-h-14 w-full min-w-0 items-stretch gap-3 px-4 py-3 text-left hover:bg-paper"
              >
                <span className={`flex w-[3ch] shrink-0 items-center justify-center self-center ${ICON_COLORS[option.id]}`}>
                  <Icon />
                </span>
                <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
                <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 items-center gap-2 text-[15px] font-medium text-ink">
                      <span className="truncate">{option.label}</span>
                      {option.beta ? <BetaBadge /> : null}
                    </span>
                    <span className="mt-0.5 block truncate text-xs leading-snug text-ink-soft">
                      {option.description}
                    </span>
                  </span>
                  <span aria-hidden className="text-lg leading-none text-ink-soft">
                    ›
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function CollectionIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 5.5h16M4 12h16M4 18.5h16" />
      <circle cx="7" cy="5.5" r="1" fill="currentColor" />
      <circle cx="7" cy="12" r="1" fill="currentColor" />
      <circle cx="7" cy="18.5" r="1" fill="currentColor" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <circle cx="12" cy="8" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function VersionIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3.5 2.64 5.35 5.91.86-4.28 4.17 1.01 5.89L12 16.99l-5.28 2.78 1.01-5.89-4.28-4.17 5.91-.86L12 3.5Z" />
    </svg>
  );
}

function MusicIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}

function AdminIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3 4.5 6v5.5c0 4.5 3.2 7.7 7.5 9.5 4.3-1.8 7.5-5 7.5-9.5V6L12 3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}
