import { THEME_COLOR_OPTIONS, themeColorClass } from "@/lib/themeAppearance.js";

export default function ThemeAppearancePicker({
  color,
  onColorChange,
  colorDisabled = false,
  unavailableColors = [],
}) {
  return (
    <div className="space-y-2 rounded-xl border border-line bg-paper p-3">
      <p className="text-sm font-medium text-ink">Cor do tema</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Cor do tema">
        {THEME_COLOR_OPTIONS.map((option) => {
          const selected = color === option.id;
          const unavailable = unavailableColors.includes(option.id) && !selected;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              aria-label={option.label}
              title={option.label}
              disabled={colorDisabled || unavailable}
              onClick={() => onColorChange(option.id)}
              className={`inline-flex h-9 items-center justify-center rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-60 ${themeColorClass(option.id)} ${selected ? "border-pine bg-card shadow-sm" : "border-line bg-card hover:border-pine/50"
                }`}
            >
              <span aria-hidden className="mr-1.5 h-2.5 w-2.5 rounded-full bg-current" />
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
