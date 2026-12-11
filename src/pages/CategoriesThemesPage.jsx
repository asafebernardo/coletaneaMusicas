import { Link } from "react-router-dom";
import PageHeader from "@/components/PageHeader.jsx";

export default function CategoriesThemesPage() {
  return (
    <>
      <PageHeader
        title="Categorias"
        subtitle="Temas personalizados e temas padrão"
        backTo="/more"
        backLabel="Voltar para Mais+"
      />
      <ul>
        <li className="border-b border-line/80 last:border-b-0">
          <Link
            to="/themes"
            className="flex min-h-14 w-full min-w-0 items-stretch gap-3 px-4 py-3 text-left hover:bg-paper"
          >
            <span className="flex w-[3ch] shrink-0 items-center justify-center self-center text-orange-500">
              <CollectionIcon />
            </span>
            <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
            <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[0.9375rem] font-medium text-ink">
                  Categorias personalizadas
                </span>
                <span className="mt-0.5 block truncate text-xs leading-snug text-ink-soft">
                  Organize músicas em listas próprias
                </span>
              </span>
              <span aria-hidden className="text-lg leading-none text-ink-soft">
                ›
              </span>
            </span>
          </Link>
        </li>
        <li className="border-b border-line/80 last:border-b-0">
          <Link
            to="/standard-themes"
            className="flex min-h-14 w-full min-w-0 items-stretch gap-3 px-4 py-3 text-left hover:bg-paper"
          >
            <span className="flex w-[3ch] shrink-0 items-center justify-center self-center text-pine">
              <CalendarIcon />
            </span>
            <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
            <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[0.9375rem] font-medium text-ink">
                  Categoria padrão
                </span>
                <span className="mt-0.5 block truncate text-xs leading-snug text-ink-soft">
                  Temas padrão do aplicativo
                </span>
              </span>
              <span aria-hidden className="text-lg leading-none text-ink-soft">
                ›
              </span>
            </span>
          </Link>
        </li>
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