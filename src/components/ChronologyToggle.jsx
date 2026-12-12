import { useI18n } from "@/lib/i18n.js";

export default function ChronologyToggle({
  value,
  onChange,
  disabled = false,
  compact = false,
  groupLabel,
}) {
  const { t } = useI18n();
  const label = groupLabel ?? t("Ordem cronológica");

  return (
    <div
      className={`inline-flex shrink-0 items-center rounded-full border border-line bg-card p-0.5 ${
        compact ? "h-8" : "h-9"
      } ${disabled ? "opacity-50" : ""}`}
      role="group"
      aria-label={label}
      aria-disabled={disabled || undefined}
    >
      <button
        type="button"
        aria-pressed={value}
        disabled={disabled}
        onClick={() => onChange(true)}
        className={`inline-flex items-center rounded-full font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
          compact ? "h-7 px-2.5 text-[0.6875rem]" : "h-8 px-3.5 text-xs"
        } ${value ? "bg-pine text-white shadow-sm" : "text-ink-soft hover:text-ink"}`}
      >
        {t("Ativada")}
      </button>
      <button
        type="button"
        aria-pressed={!value}
        disabled={disabled}
        onClick={() => onChange(false)}
        className={`inline-flex items-center rounded-full font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
          compact ? "h-7 px-2.5 text-[0.6875rem]" : "h-8 px-3.5 text-xs"
        } ${!value ? "bg-pine text-white shadow-sm" : "text-ink-soft hover:text-ink"}`}
      >
        {t("Desativada")}
      </button>
    </div>
  );
}