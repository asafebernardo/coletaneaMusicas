import { useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useI18n } from "@/lib/i18n.js";
import { printSongFile } from "@/lib/songExport.js";
import { useWebApp } from "@/lib/webLayout.js";
import { useCustomerPlan } from "@/lib/customerPlan.js";

const pineButton =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/90 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8";

const paperButton =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";

export default function SongPageHeaderMenu({
  song,
  surface = "pine",
  canManage = false,
  projectionStage = false,
  showInfo = false,
  categoryReturn,
  requestedView,
  onOpenProjetor,
  onOpenMobileProjection,
  onOpenDownload,
  onOpenShareLyrics,
  onFeedback,
  attached = false,
}) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const webApp = useWebApp();
  const { canUseProjection } = useCustomerPlan();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState("");
  const rootRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  const showProjection = canUseProjection;

  const items = [
    {
      id: "download",
      label: t("Download"),
      icon: DownloadIcon,
      visible: true,
      action: () => {
        setOpen(false);
        onOpenDownload?.();
      },
    },
    {
      id: "print",
      label: t("Imprimir"),
      icon: PrintIcon,
      visible: true,
      action: async () => {
        setBusy("print");
        try {
          await printSongFile(song);
        } catch {
          onFeedback?.(t("Não foi possível imprimir a música."));
        } finally {
          setBusy("");
          setOpen(false);
        }
      },
    },
    {
      id: "share",
      label: t("Compartilhar letra"),
      icon: ShareIcon,
      visible: true,
      action: () => {
        setOpen(false);
        onOpenShareLyrics?.();
      },
    },
    {
      id: "info",
      label: t("Informações"),
      icon: InfoIcon,
      visible: showInfo,
      linkTo: `/songs/${song.id}/info`,
      linkState: { categoryReturn, viewMode: requestedView },
    },
    {
      id: "projection",
      label: t("Projeção"),
      icon: ProjectionIcon,
      visible: showProjection,
      action: () => {
        setOpen(false);
        if (projectionStage && onOpenProjetor) {
          onOpenProjetor();
          return;
        }
        if (!projectionStage && onOpenMobileProjection) {
          onOpenMobileProjection();
          return;
        }
        navigate("/projection", { state: { openSongId: song.id } });
      },
    },
  ].filter((item) => item.visible);

  const menuPanelClass = attached
    ? "menu-drop absolute right-0 top-full z-40 w-max max-w-[11.5rem] border-b border-l border-line bg-card py-1 text-ink"
    : "menu-pop absolute right-0 top-full z-40 mt-1 w-max max-w-[11.5rem] rounded-2xl border border-line bg-card p-1 text-ink shadow-lg";

  const itemClass = (busy) =>
    `flex w-full min-w-0 items-center gap-2 text-sm text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
      attached ? "h-10 px-3" : "h-9 rounded-xl px-2"
    }${busy ? " disabled:cursor-wait disabled:opacity-60" : ""}`;

  return (
    <div className={attached ? "contents" : "relative shrink-0"} ref={rootRef}>
      <button
        type="button"
        className={surface === "pine" ? pineButton : paperButton}
        aria-label={t("Mais opções")}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((current) => !current)}
      >
        <KebabIcon />
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className={menuPanelClass}
        >
          {items.map((item) => {
            const Icon = item.icon;
            const isBusy = busy === item.id;
            if (item.linkTo) {
              return (
                <Link
                  key={item.id}
                  to={item.linkTo}
                  state={item.linkState}
                  role="menuitem"
                  title={item.label}
                  className={itemClass(false)}
                  onClick={() => setOpen(false)}
                >
                  <Icon />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                disabled={Boolean(busy)}
                className={itemClass(Boolean(busy))}
                onClick={item.action}
              >
                <Icon />
                <span className="truncate">{isBusy ? t("Aguarde…") : item.label}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function KebabIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="currentColor">
      <circle cx="12" cy="5" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="12" cy="19" r="1.6" />
    </svg>
  );
}

function PrintIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 8V4h10v4" />
      <rect x="5" y="8" width="14" height="9" rx="1.5" />
      <path d="M7 14h10v6H7z" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 4v10" />
      <path d="m8 11 4 4 4-4" />
      <path d="M5 20h14" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
      <path d="m8.7 13.2 6.6 3.8" />
      <path d="m15.3 6.2-6.6 3.8" />
    </svg>
  );
}

function ProjectionIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="11" rx="1.5" />
      <path d="M12 15v3.5" />
      <path d="M8 18.5h8" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </svg>
  );
}
