import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "@/lib/i18n.js";
import { COMMUNITY_EVENT, getActiveCommunity } from "@/lib/communities.js";
import { canManageSongs } from "@/lib/songs.js";

const paperButton =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-card text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";

const pineButton =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/90 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8";

export default function SongListMenu({ variant = "paper", attached = false }) {
  const [open, setOpen] = useState(false);
  const [tick, setTick] = useState(0);
  const rootRef = useRef(null);
  const menuId = useId();
  const { t } = useI18n();
  const canManage = canManageSongs();
  const community = useMemo(() => getActiveCommunity(), [tick]);

  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener(COMMUNITY_EVENT, refresh);
    return () => window.removeEventListener(COMMUNITY_EVENT, refresh);
  }, []);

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
    { id: "compartilhar", label: t("Compartilhar"), to: "/share" },
    { id: "sobre-cantavi", label: t("Sobre o Cantavi"), to: "/about/cantavi" },
    { id: "configuracoes", label: t("Configurações"), to: "/settings" },
    ...(canManage ? [{ id: "admin", label: t("Admin"), to: "/admin" }] : []),
    {
      id: "sobre-comunidade",
      label: t("Sobre a {name}", { name: String(community.nome || "comunidade").trim() }),
      to: "/about/community",
    },
  ];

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
              ? "menu-drop absolute right-0 top-full z-40 w-64 border-b border-l border-line bg-card py-1 text-ink"
              : "menu-pop absolute right-0 top-full z-30 mt-1 w-max min-w-52 max-w-[18rem] rounded-2xl border border-line bg-card p-1.5 text-ink shadow-lg"
          }
        >
          {items.map((item) => (
            <Link
              key={item.id}
              to={item.to}
              role="menuitem"
              title={item.label}
              className={`flex w-full min-w-0 items-center text-sm text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                attached ? "h-11 px-4" : "h-10 rounded-xl px-2.5"
              }`}
              onClick={() => setOpen(false)}
            >
              <span className="truncate">{item.label}</span>
            </Link>
          ))}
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
