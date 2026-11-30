import { Link } from "react-router-dom";

export default function AdminPlaceholderPage({ title, backTo = "/admin" }) {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-pine-dark bg-pine px-4 text-white shadow-sm landscape-mobile:h-11">
      <Link
        to={backTo}
        aria-label={backTo === "/admin" ? "Voltar para Admin" : "Voltar para Cifrador"}
        className="-ml-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8"
      >
        <span aria-hidden className="text-xl leading-none">
          ‹
        </span>
      </Link>
      <h1 className="min-w-0 flex-1 truncate text-lg font-semibold leading-tight text-white landscape-mobile:text-base">
        {title}
      </h1>
    </header>
  );
}
