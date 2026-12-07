export default function FavoriteButton({ favorite, onToggle, variant = "list", surface = "pine" }) {
  const sizeClass = variant === "header" ? "h-10 w-10" : "h-11 w-11";
  const onPaper = variant === "header" && surface === "paper";
  const colorClass = onPaper
    ? favorite
      ? "text-amber-500 hover:bg-card"
      : "text-ink-soft hover:bg-card hover:text-ink"
    : variant === "header"
      ? favorite
        ? "text-amber-300 hover:bg-white/15"
        : "text-white/90 hover:bg-white/15 hover:text-white"
      : favorite
        ? "text-amber-400 hover:bg-paper"
        : "text-ink-soft hover:bg-paper hover:text-amber-400";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={favorite}
      aria-label={favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
      className={`inline-flex ${sizeClass} shrink-0 items-center justify-center self-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${colorClass}`}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className="h-5 w-5"
        fill={favorite ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m12 3.5 2.64 5.35 5.91.86-4.28 4.17 1.01 5.89L12 16.99l-5.28 2.78 1.01-5.89-4.28-4.17 5.91-.86L12 3.5Z" />
      </svg>
    </button>
  );
}
