import { Link } from "react-router-dom";
import PageHeader from "@/components/PageHeader.jsx";
import { useI18n } from "@/lib/i18n.js";
import { ADMIN_PLACEHOLDER_FEATURES } from "@/lib/betaFeatures.js";

const ADMIN_OPTIONS = [
  {
    id: "explorar-categorias",
    label: "Categorias",
    description: "Músicas por autor, álbum e ano",
    to: "/categories",
    icon: CollectionIcon,
  },
  {
    id: "temas",
    label: "Período de restrição",
    description: "Período e horário de restrição de músicas",
    to: "/admin/themes",
    icon: CalendarIcon,
  },
  {
    id: "categorias",
    label: "Cadastro de categorias",
    description: "Autores, álbuns e anos",
    to: "/admin/categories",
    icon: SettingsIcon,
  },
  {
    id: "previews",
    label: "Áudios pendentes",
    description: "Adicionar áudio às músicas sem prévia",
    to: "/admin/previews",
    icon: PendingAudioIcon,
  },
  {
    id: "geral",
    label: "Geral",
    description: "Instalação, créditos, menu Versões e configurações do ADM",
    to: "/admin/general",
    icon: GeneralIcon,
  },
  {
    id: "versionamento",
    label: "Versionamento",
    description: "Notas e publicação da comunidade aberta",
    to: "/admin/versioning",
    icon: VersionIcon,
  },
  {
    id: "planos",
    label: "Planos",
    description: "Cadastro de planos",
    to: "/admin/plans",
    icon: PlansIcon,
  },
  {
    id: "importers",
    label: "Importers",
    description: "Importadores de músicas e cifras",
    to: "/admin/importers",
    icon: ImportIcon,
  },
  {
    id: "download",
    label: "Download",
    description: "Baixar músicas em Word ou PDF",
    to: "/admin/download",
    icon: DownloadIcon,
  },
  {
    id: "chat-ia",
    label: "Chat IA",
    description: "Adição de letras automatizadas por IA",
    to: "/admin/chat-ia",
    icon: ChatIcon,
  },
  ...ADMIN_PLACEHOLDER_FEATURES.map((feature) => ({
    ...feature,
    to: `/admin/${feature.id}`,
    icon: SettingsIcon,
  })),
];

export default function AdminPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title="Admin" subtitle="Ferramentas temporárias de administração" backTo="/more" backLabel="Voltar para Mais+" />

      <ul>
        {ADMIN_OPTIONS.map((option) => {
          const Icon = option.icon;
          return (
            <li key={option.id} className="border-b border-line/80 last:border-b-0">
              <Link
                to={option.to}
                className="flex min-h-14 w-full min-w-0 items-stretch gap-3 px-4 py-3 text-left hover:bg-paper"
              >
                <span className="flex w-[3ch] shrink-0 items-center justify-center self-center text-pine">
                  <Icon />
                </span>
                <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
                <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.9375rem] font-medium text-ink">
                      {t(option.label)}
                    </span>
                    {option.description ? (
                      <span className="mt-0.5 block truncate text-xs leading-snug text-ink-soft">
                        {t(option.description)}
                      </span>
                    ) : null}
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

function PendingAudioIcon() {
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
      <path d="M12 8v4m-2-2h4" />
    </svg>
  );
}

function CalendarIcon() {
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
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M8 3.5v3M16 3.5v3M3.5 10h17" />
      <path d="M12 13.5v3M10.5 15h3" />
    </svg>
  );
}

function PlansIcon() {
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
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M8 9h8M8 12.5h8M8 16h5" />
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
      <path d="M12 8v4l2.5 1.5" />
      <path d="M4.5 12a7.5 7.5 0 1 0 1.8-4.9" />
      <path d="M4 4.5V8h3.5" />
    </svg>
  );
}

function GeneralIcon() {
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
      <path d="M4 7h3m4 0h9M4 17h9m4 0h3" />
      <circle cx="9" cy="7" r="2" />
      <circle cx="15" cy="17" r="2" />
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

function ChordIcon() {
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
      <rect x="4.5" y="3.5" width="15" height="17" rx="1.5" />
      <path d="M8 7.5h8M8 12h8M8 16.5h5" />
      <circle cx="15.5" cy="16.5" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ImportIcon() {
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
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function ChatIcon() {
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
      <path d="M5 16.5 3.5 20.5 8 18.2A8 8 0 1 0 5 16.5Z" />
      <path d="M8.5 10.5h7M8.5 14h4" />
    </svg>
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
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 20h14" />
    </svg>
  );
}
