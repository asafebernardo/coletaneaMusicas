import { useI18n } from "@/lib/i18n.js";
import { useAdminUiViewToggle, viewLabel, UserViewIcon } from "@/components/AdminUiPreviewFab.jsx";
import { ADMIN_UI_VIEW } from "@/lib/adminUiPreview.js";

export default function AdminUiViewMenuRow() {
  const { t } = useI18n();
  const { adminView, viewMode, nextViewMode, onToggle } = useAdminUiViewToggle();

  return (
    <section className="border-b border-line/80">
      <h2 className="px-4 pb-1.5 pt-4 text-[0.6875rem] font-semibold uppercase tracking-wide text-ink-soft">
        {t("Pré-visualização")}
      </h2>
      <button
        type="button"
        className="flex min-h-14 w-full min-w-0 items-stretch gap-3 px-4 py-3 text-left hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pine"
        onClick={onToggle}
        aria-pressed={adminView}
      >
        <span className="flex w-[3ch] shrink-0 items-center justify-center self-center text-pine">
          {viewMode === ADMIN_UI_VIEW.admin ? <AdminViewIcon /> : viewMode === ADMIN_UI_VIEW.user ? <UserViewIcon /> : <ClientViewIcon />}
        </span>
        <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
        <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span className="min-w-0 flex-1">
            <span className="block text-[0.9375rem] font-medium text-ink">
              {t("Visualiza\u00e7\u00e3o", { mode: viewLabel(viewMode, t) })}
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-ink-soft">
              {t("Alternar para {mode}", { mode: viewLabel(nextViewMode, t) })}
            </span>
          </span>
          <span className="shrink-0 rounded-full border border-line bg-paper px-2.5 py-1 text-[0.6875rem] font-semibold text-ink">
            {viewLabel(viewMode, t)}
          </span>
        </span>
      </button>
    </section>
  );
}

function ClientViewIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function AdminViewIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3 4.5 6v5.5c0 4.5 3.2 7.7 7.5 9.5 4.3-1.8 7.5-5 7.5-9.5V6L12 3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}