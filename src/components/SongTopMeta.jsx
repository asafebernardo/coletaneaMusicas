import MarqueeText from "@/components/MarqueeText.jsx";

export default function SongTopMeta({
  song,
  summary = "",
  centered = false,
  variant = "pine",
}) {
  if (!song) return null;
  const paper = variant === "paper";
  return (
    <h1
      className={`flex min-h-6 min-w-0 max-w-full items-stretch gap-2 ${
        centered ? "justify-center" : ""
      }`}
    >
      <span
        className={`flex w-[3ch] shrink-0 items-center justify-end text-base font-semibold tabular-nums leading-tight ${
          paper ? "text-ink" : "text-white"
        }`}
      >
        {String(song.numero).padStart(3, "0")}
      </span>
      <span
        aria-hidden
        className={`w-px shrink-0 self-stretch ${paper ? "bg-line" : "bg-white/25"}`}
      />
      <span
        className={`flex min-w-0 flex-1 flex-col justify-center ${
          centered ? "items-center text-center" : ""
        }`}
      >
        <MarqueeText
          text={song.titulo}
          maxChars={56}
          className={`${
            paper
              ? "text-base font-semibold leading-tight text-ink"
              : "text-sm font-semibold leading-tight text-white landscape-mobile:text-xs"
          }`}
        />
        {summary ? (
          <span
            className={`mt-0.5 max-w-full truncate text-[0.625rem] leading-tight ${
              paper ? "text-ink-soft" : "text-white/70"
            }`}
            title={summary}
          >
            {summary}
          </span>
        ) : null}
      </span>
    </h1>
  );
}