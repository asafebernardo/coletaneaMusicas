import { useState } from "react";
import { useI18n } from "@/lib/i18n.js";
import { getAdminToken, setAdminToken } from "@/lib/adminAuth.js";
import { isDynamicCatalogEnabled } from "@/lib/apiBase.js";
import AdminConfigBadge from "@/components/AdminConfigBadge.jsx";

export default function AdminTokenSettings() {
  const { t } = useI18n();
  const [adminToken, setAdminTokenField] = useState(() => getAdminToken());

  if (!isDynamicCatalogEnabled()) return null;

  return (
    <section className="rounded-2xl border border-line bg-paper/60 p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-semibold text-ink">{t("Token de administrador")}</h2>
        <AdminConfigBadge />
      </div>
      <p className="mt-0.5 text-xs text-ink-soft">
        {t("Necessário para editar músicas quando o catálogo vem da API (Postgres). O valor corresponde a ADMIN_TOKEN no servidor.")}
      </p>
      <input
        type="password"
        autoComplete="off"
        value={adminToken}
        onChange={(event) => {
          const value = event.target.value;
          setAdminTokenField(value);
          setAdminToken(value);
        }}
        className="mt-3 h-10 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink outline-none ring-pine focus:ring-2"
        aria-label={t("Token de administrador")}
        placeholder={t("Bearer token da API")}
      />
    </section>
  );
}