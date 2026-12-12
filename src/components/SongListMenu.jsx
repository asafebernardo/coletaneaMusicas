import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ConnectCommunityDialog from "@/components/ConnectCommunityDialog.jsx";
import { useI18n } from "@/lib/i18n.js";
import { catalogMenuLinkState } from "@/lib/menuBack.js";

const paperButton =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-card text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";

const pineButton =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/90 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8";

const ITEM_ICONS = {
  conectar: QrCodeIcon,
  compartilhar: ShareIcon,
  "sobre-cantavi": InfoIcon,
};

export default function SongListMenu({ variant = "paper", attached = false }) {
  const [open, setOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const rootRef = useRef(null);
  const menuId = useId();
  const { t } = useI18n();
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

  const items = [
    { id: "conectar", label: t("Comunidade") },
    { id: "compartilhar", label: t("Compartilhar"), to: "/share" },
    { id: "sobre-cantavi", label: t("Sobre"), to: "/about/cantavi" },
  ];

  const itemClass = `flex w-full min-w-0 items-center gap-2 text-sm text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
    attached ? "h-10 px-3" : "h-9 rounded-xl px-2"
  }`;

  return (
    <div className={attached ? "contents" : "relative shrink-0"} ref={rootRef}>
      <button
        type="button"
        className={variant === "pine" ? pineButton : paperButton}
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
          className={
            attached
              ? "menu-drop absolute right-0 top-full z-40 w-max max-w-[11.5rem] border-b border-l border-line bg-card py-1 text-ink"
              : "menu-pop absolute right-0 top-full z-30 mt-1 w-max max-w-[11.5rem] rounded-2xl border border-line bg-card p-1 text-ink shadow-lg"
          }
        >
          {items.map((item) => {
            const Icon = ITEM_ICONS[item.id];
            const content = (
              <>
                {Icon ? <Icon /> : null}
                <span className="truncate">{item.label}</span>
              </>
            );
            if (!item.to) {
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  title={item.label}
                  className={itemClass}
                  onClick={() => {
                    setOpen(false);
                    setConnectOpen(true);
                  }}
                >
                  {content}
                </button>
              );
            }
            return (
              <Link
                key={item.id}
                to={item.to}
                state={catalogMenuLinkState()}
                role="menuitem"
                title={item.label}
                className={itemClass}
                onClick={() => setOpen(false)}
              >
                {content}
              </Link>
            );
          })}
        </div>
      ) : null}
      {connectOpen ? <ConnectCommunityDialog onClose={() => setConnectOpen(false)} /> : null}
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

function QrCodeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="7" height="7" rx="1.2" />
      <rect x="14" y="3" width="7" height="7" rx="1.2" />
      <rect x="3" y="14" width="7" height="7" rx="1.2" />
      <path d="M14 14h2.5v2.5H14zM18.5 14H21M14 18.5V21M18.5 18.5H21V21h-2.5" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
      <path d="m8.7 13.2 6.6 3.8" />
      <path d="m15.3 6.2-6.6 3.8" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </svg>
  );
}
