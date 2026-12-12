import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import AdminUiPreviewFab from "@/components/AdminUiPreviewFab.jsx";
import WebSongDesk from "@/components/WebSongDesk.jsx";
import { showsAdminUi, useAdminUiViewMode, useShowsAdminUi } from "@/lib/adminUiPreview.js";
import { isSongDeskPath, MobileChromeContext, PhonePreviewProvider } from "@/lib/webLayout.js";

export default function AppFrame({ children, navigation = null, wide = false }) {
  const { pathname } = useLocation();
  const desk = Boolean(navigation) && isSongDeskPath(pathname);
  const canAdminister = useShowsAdminUi();
  const { viewMode } = useAdminUiViewMode();
  const [mode, setMode] = useState(() => (showsAdminUi() ? "edicao" : "leitura"));
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!desk) setPreviewOpen(false);
  }, [desk]);

  useEffect(() => {
    if (!canAdminister) setMode("leitura");
  }, [canAdminister, viewMode]);

  useEffect(() => {
    if (!previewOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setPreviewOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previewOpen]);

  if (navigation) {
    return (
      <PhonePreviewProvider openPreview={() => setPreviewOpen(true)}>
        <div className="flex h-dvh overflow-hidden bg-paper text-ink">
          {navigation}
          {desk ? (
            <WebSongDesk mode={mode} onModeChange={setMode} />
          ) : (
            <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-card">
              {children}
            </div>
          )}
          {previewOpen && desk ? (
            <div
              className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-6"
              onClick={() => setPreviewOpen(false)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Prévia do celular"
                className="flex h-[min(44rem,100%)] w-full max-w-[22rem] flex-col overflow-hidden rounded-[1.75rem] border border-white/15 bg-card shadow-2xl"
                onClick={(event) => event.stopPropagation()}
              >
                <MobileChromeContext.Provider value={true}>{children}</MobileChromeContext.Provider>
              </div>
            </div>
          ) : null}
        </div>
      </PhonePreviewProvider>
    );
  }

  if (wide) {
    return (
      <div className="h-dvh overflow-hidden bg-paper text-ink">
        <div className="flex h-full min-h-0 w-full flex-col overflow-hidden">{children}</div>
      </div>
    );
  }

  return (
    <div className="h-dvh overflow-hidden bg-paper text-ink">
      <div className="mx-auto flex h-full min-h-0 w-full flex-col overflow-hidden bg-card pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] desktop-card:my-6 desktop-card:h-[calc(100dvh-3rem)] desktop-card:max-w-phone desktop-card:rounded-[2rem] desktop-card:border desktop-card:border-line desktop-card:pl-0 desktop-card:pr-0 desktop-card:shadow-sm">
        {children}
      </div>
      <AdminUiPreviewFab />
    </div>
  );
}
