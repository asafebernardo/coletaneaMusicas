import { Link } from "react-router-dom";

const CIFRADOR_OPTIONS = [
  {
    id: "cifraclub",
    label: "Cifraclub para Cifras",
    to: "/admin/cifrador/cifraclub",
  },
  {
    id: "letramus",
    label: "Letramus para Cifras",
    to: "/admin/cifrador/letramus",
  },
];

export default function CifradorPage() {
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
          Cifrador
        </h1>
      </header>

      <ul>
        {CIFRADOR_OPTIONS.map((option) => (
          <li key={option.id} className="border-b border-line/80 last:border-b-0">
            <Link
              to={option.to}
              className="flex min-h-14 w-full min-w-0 items-stretch gap-3 px-4 py-3 text-left hover:bg-paper"
            >
              <span className="flex w-[3ch] shrink-0 items-center justify-center self-center text-pine">
                <ChordIcon />
              </span>
              <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
              <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                <span className="block min-w-0 flex-1 truncate text-[0.9375rem] font-medium text-ink">
                  {option.label}
                </span>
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
