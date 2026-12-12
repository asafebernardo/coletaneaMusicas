import { useI18n } from "@/lib/i18n.js";

export default function AdminConfigBadge({ className = "" }) {
  const { t } = useI18n();
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md bg-pine/12 px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wide text-pine ${className}`}
    >
      {t("Admin")}
    </span>
  );
}

export function AdminSectionTitle({ title, className = "" }) {
  const { t } = useI18n();
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      <AdminConfigBadge />
      <span className="sr-only">{t("Configuração de administrador")}</span>
    </div>
  );
}