import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "@/lib/i18n.js";

export default function FavoriteButton({ favorite, onToggle, variant = "list", surface = "pine" }) {
  const { t } = useI18n();
  const buttonRef = useRef(null);
  const hideToastRef = useRef(null);
  const toastId = useId();
  const [toast, setToast] = useState("");
  const [toastStyle, setToastStyle] = useState(null);

  useEffect(() => () => window.clearTimeout(hideToastRef.current), []);

  useLayoutEffect(() => {
    if (!toast) {
      setToastStyle(null);
      return undefined;
    }
    const place = () => {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;
      const margin = 8;
      const centerX = rect.left + rect.width / 2;
      const left = Math.min(Math.max(margin, centerX), window.innerWidth - margin);
      setToastStyle({ top: rect.bottom + 6, left });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [toast]);

  const sizeClass = variant === "header" ? "h-10 w-10" : "h-11 w-11";
  const onPaper = variant === "header" && surface === "paper";
  const colorClass = onPaper
    ? favorite
      ? "text-amber-500 hover:bg-card"
      : "text-ink-soft hover:bg-card hover:text-ink"
    : variant === "header"
      ? favorite
        ? "text-amber-300 hover:bg-white/15"
        : "text-white/90 hover:bg-white/15 hover:text-white"
      : favorite
        ? "text-amber-400 hover:bg-paper"
        : "text-ink-soft hover:bg-paper hover:text-amber-400";

  const handleToggle = () => {
    const adding = !favorite;
    onToggle();
    setToast(adding ? t("Adicionada aos favoritos.") : t("Removida dos favoritos."));
    window.clearTimeout(hideToastRef.current);
    hideToastRef.current = window.setTimeout(() => setToast(""), 2200);
  };

  const toastNode =
    toast && toastStyle
      ? createPortal(
          <p
            id={toastId}
            role="status"
            style={{ top: toastStyle.top, left: toastStyle.left }}
            className="pointer-events-none fixed z-[100] max-w-[min(calc(100vw-1rem),15rem)] -translate-x-1/2 rounded-xl border border-line bg-card px-3 py-2.5 text-center text-sm font-semibold leading-snug text-ink shadow-[0_8px_24px_rgba(0,0,0,0.18)]"
          >
            {toast}
          </p>,
          document.body,
        )
      : null;

  return (
    <>
      {toastNode}
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        aria-pressed={favorite}
        aria-describedby={toast ? toastId : undefined}
        aria-label={favorite ? t("Remover dos favoritos") : t("Adicionar aos favoritos")}
        className={`inline-flex ${sizeClass} shrink-0 items-center justify-center self-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${colorClass}`}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className="h-5 w-5"
          fill={favorite ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m12 3.5 2.64 5.35 5.91.86-4.28 4.17 1.01 5.89L12 16.99l-5.28 2.78 1.01-5.89-4.28-4.17 5.91-.86L12 3.5Z" />
        </svg>
      </button>
    </>
  );
}