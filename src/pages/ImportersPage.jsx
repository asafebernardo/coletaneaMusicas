import { Link } from "react-router-dom";
import PageHeader from "@/components/PageHeader.jsx";

const IMPORTERS_OPTIONS = [
  {
    id: "main",
    label: "Main importer",
    description: "Importador principal de músicas",
    to: "/admin/importers/main",
  },
  {
    id: "cifraclub",
    label: "Cifraclub importer",
    description: "Importar cifras do Cifraclub",
    to: "/admin/importers/cifraclub",
  },
  {
    id: "letramus",
    label: "Letramus importer",
    description: "Importar cifras do Letramus",
    to: "/admin/importers/letramus",
  },
];

export default function ImportersPage() {
  return (
    <>
      <PageHeader
        title="Importers"
        subtitle="Importadores de músicas e cifras"
        backTo="/communities"
        backLabel="Voltar para Comunidades"
      />
      <ul>
        {IMPORTERS_OPTIONS.map((option) => (
          <li key={option.id} className="border-b border-line/80 last:border-b-0">
            <Link
              to={option.to}
              className="flex min-h-14 w-full min-w-0 items-stretch gap-3 px-4 py-3 text-left hover:bg-paper"
            >
              <span className="flex w-[3ch] shrink-0 items-center justify-center self-center text-pine">
                <ImportIcon />
              </span>
              <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
              <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                <span className="block min-w-0 flex-1 truncate text-[0.9375rem] font-medium text-ink">
                  {option.label}
                </span>
                {option.description ? (
                  <span className="mt-0.5 block truncate text-xs leading-snug text-ink-soft">
                    {option.description}
                  </span>
                ) : null}
                <span aria-hidden className="text-lg leading-none text-ink-soft">
                  ›
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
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