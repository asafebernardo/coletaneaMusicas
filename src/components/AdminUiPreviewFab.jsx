import { useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useI18n } from "@/lib/i18n.js";
import { useCanAdministerCommunity } from "@/lib/communityAccess.js";
import {
  ADMIN_UI_VIEW,
  pathRequiresAdminUi,
  useAdminUiViewMode,
} from "@/lib/adminUiPreview.js";
import { useIsWebLayout, useMobileChrome } from "@/lib/webLayout.js";

export function useAdminUiViewToggle() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { viewMode, toggleViewMode } = useAdminUiViewMode();
  const adminView = viewMode === ADMIN_UI_VIEW.admin;
  const nextViewMode = viewMode === ADMIN_UI_VIEW.admin
    ? ADMIN_UI_VIEW.client
    : viewMode === ADMIN_UI_VIEW.client
      ? ADMIN_UI_VIEW.user
      : ADMIN_UI_VIEW.admin;

  const onToggle = useCallback(() => {
    const next = toggleViewMode();
    if (next !== ADMIN_UI_VIEW.admin && pathRequiresAdminUi(pathname)) {
      navigate("/more", { replace: true, state: { adminPreview: next } });
    }
  }, [navigate, pathname, toggleViewMode]);

  return { adminView, viewMode, nextViewMode, onToggle };
}

export default function AdminUiPreviewFab() {
  const { t } = useI18n();
  const web = useIsWebLayout() && !useMobileChrome();
  const canAdminister = useCanAdministerCommunity();
  const { adminView, viewMode, onToggle } = useAdminUiViewToggle();

  if (web || !canAdminister) return null;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={adminView}
      className="fixed right-4 z-30 inline-flex h-11 items-center gap-2 rounded-full border border-line bg-card px-3.5 text-xs font-semibold text-ink shadow-lg ring-1 ring-black/5 hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine landscape-mobile:h-10 landscape-mobile:px-3"
      style={{ bottom: "calc(3.75rem + env(safe-area-inset-bottom, 0px))" }}
      aria-label={t("Alternar visualiza\u00e7\u00e3o")}
    >
      {viewMode === ADMIN_UI_VIEW.admin ? <AdminViewIcon /> : viewMode === ADMIN_UI_VIEW.user ? <UserViewIcon /> : <ClientViewIcon />}
      <span>{viewLabel(viewMode, t)}</span>
    </button>
  );
}

export function viewLabel(mode, t) {
  if (mode === ADMIN_UI_VIEW.admin) return t("Administrador");
  if (mode === ADMIN_UI_VIEW.user) return t("Usu\u00e1rio");
  return t("Cliente");
}

export function UserViewIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="3.25" />
      <path d="M5 20c.7-3.4 3.2-5.25 7-5.25s6.3 1.85 7 5.25" />
    </svg>
  );
}

function ClientViewIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function AdminViewIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3 4.5 6v5.5c0 4.5 3.2 7.7 7.5 9.5 4.3-1.8 7.5-5 7.5-9.5V6L12 3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
