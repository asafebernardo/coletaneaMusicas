export default function CommunityDownloadBanner({ download, onCancel }) {
  if (!download) return null;
  return (
    <section
      className="sticky top-14 z-10 border-b border-line bg-paper px-4 py-3 landscape-mobile:top-11"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">Abrindo {download.nome}</p>
          <p className="mt-0.5 text-xs text-ink-soft">{download.label}</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="shrink-0 rounded-full px-2 py-1 text-xs font-medium text-ink-soft hover:bg-card hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
        >
          Cancelar
        </button>
      </div>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-card"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={download.progress}
        aria-valuetext={`${download.label}, ${download.progress}%`}
        aria-label={download.label}
      >
        <div
          className="h-full rounded-full bg-pine transition-[width] duration-200 ease-out"
          style={{ width: `${download.progress}%` }}
        />
      </div>
      <p className="mt-1.5 text-xs tabular-nums text-ink-soft">{download.progress}%</p>
      <p className="mt-1 text-xs text-ink-soft">
        A comunidade abre quando músicas, letras e cifras terminarem de baixar.
      </p>
    </section>
  );
}