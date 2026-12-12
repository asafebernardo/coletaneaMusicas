export default function CommunityStatGrid({ counts }) {
  return (
    <dl className="mt-3 grid grid-cols-3 gap-2">
      <Stat label="Músicas" value={counts ? counts.musicas : "—"} />
      <Stat label="Letras" value={counts ? counts.letras : "—"} />
      <Stat label="Cifras" value={counts ? counts.cifras : "—"} />
    </dl>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-paper px-2 py-2 text-center">
      <dt className="text-[0.6875rem] text-ink-soft">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold tabular-nums text-ink">{value}</dd>
    </div>
  );
}