import { useCallback, useEffect, useMemo, useState } from "react";
import { canAdministerCommunity } from "./communityAccess.js";
import { getActiveCommunity, useActiveCommunity } from "./communities.js";

export const ADMIN_UI_VIEW_EVENT = "cantavi-admin-ui-view-changed";

export const ADMIN_UI_VIEW = {
  admin: "admin",
  client: "cliente",
  user: "usuario",
};

const VIEW_ORDER = [ADMIN_UI_VIEW.admin, ADMIN_UI_VIEW.client, ADMIN_UI_VIEW.user];

const STORAGE_KEY = "cantavi-admin-ui-view";

export function readAdminUiViewMode(storage = globalThis.localStorage) {
  try {
    const value = String(storage?.getItem(STORAGE_KEY) || "").trim();
    return VIEW_ORDER.includes(value) ? value : ADMIN_UI_VIEW.admin;
  } catch {
    return ADMIN_UI_VIEW.admin;
  }
}

export function writeAdminUiViewMode(mode, storage = globalThis.localStorage) {
  const next = VIEW_ORDER.includes(mode) ? mode : ADMIN_UI_VIEW.admin;
  try {
    storage?.setItem(STORAGE_KEY, next);
  } catch {
    /* ignore */
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(ADMIN_UI_VIEW_EVENT));
  }
  return next;
}

export function showsAdminUi(community = getActiveCommunity(), viewMode = readAdminUiViewMode()) {
  if (!canAdministerCommunity(community)) return false;
  return viewMode === ADMIN_UI_VIEW.admin;
}

export function useAdminUiViewMode() {
  const [viewMode, setViewModeState] = useState(readAdminUiViewMode);

  useEffect(() => {
    const refresh = () => setViewModeState(readAdminUiViewMode());
    window.addEventListener(ADMIN_UI_VIEW_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(ADMIN_UI_VIEW_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const setViewMode = useCallback((mode) => {
    setViewModeState(writeAdminUiViewMode(mode));
  }, []);

  const toggleViewMode = useCallback(() => {
    const current = readAdminUiViewMode();
    const next = VIEW_ORDER[(VIEW_ORDER.indexOf(current) + 1) % VIEW_ORDER.length];
    setViewMode(next);
    return next;
  }, [setViewMode]);

  return { viewMode, setViewMode, toggleViewMode };
}

export function useShowsAdminUi() {
  const community = useActiveCommunity();
  const { viewMode } = useAdminUiViewMode();
  return useMemo(() => showsAdminUi(community, viewMode), [community, viewMode]);
}

/** Rotas que exigem visualização de administrador no mobile. */
export function pathRequiresAdminUi(pathname) {
  if (pathname.startsWith("/admin")) return true;
  if (pathname === "/songs/new") return true;
  if (/^\/songs\/\d+\/edit$/.test(pathname)) return true;
  return false;
}
