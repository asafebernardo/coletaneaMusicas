import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useHeaderIconButtonClass } from "@/components/PageHeader.jsx";
import { useI18n } from "@/lib/i18n.js";

export default function CommunityQrScanButton({ disabled, error, onScan, onConsumedError }) {
  const { t } = useI18n();
  const iconButtonClass = useHeaderIconButtonClass();
  const buttonRef = useRef(null);
  const hideToastRef = useRef(null);
  const onConsumedErrorRef = useRef(onConsumedError);
  const toastId = useId();
  const [toast, setToast] = useState("");
  const [toastStyle, setToastStyle] = useState(null);
  onConsumedErrorRef.current = onConsumedError;

  useEffect(() => () => window.clearTimeout(hideToastRef.current), []);

  useEffect(() => {
    if (!error) {
      setToast("");
      return undefined;
    }
    setToast(t(error));
    window.clearTimeout(hideToastRef.current);
    hideToastRef.current = window.setTimeout(() => {
      setToast("");
      onConsumedErrorRef.current?.();
    }, 2800);
    return undefined;
  }, [error, t]);

  useLayoutEffect(() => {
    if (!toast) {
      setToastStyle(null);
      return undefined;
    }
    const place = () => {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;
      const margin = 8;
      const width = Math.min(window.innerWidth - margin * 2, 256);
      const half = width / 2;
      const centerX = rect.left + rect.width / 2;
      const left = Math.min(
        Math.max(margin + half, centerX),
        window.innerWidth - margin - half,
      );
      setToastStyle({ top: rect.bottom + 6, left, width });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [toast]);

  const toastNode =
    toast && toastStyle
      ? createPortal(
          <p
            id={toastId}
            role="alert"
            style={{ top: toastStyle.top, left: toastStyle.left, width: toastStyle.width }}
            className="pointer-events-none fixed z-[100] -translate-x-1/2 rounded-xl border border-danger/35 bg-danger-soft px-3 py-2.5 text-center text-sm font-semibold leading-snug text-danger shadow-[0_8px_24px_rgba(0,0,0,0.18)]"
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
        onClick={() => void onScan()}
        disabled={disabled}
        aria-describedby={toast ? toastId : undefined}
        aria-label={t("Ler QR Code")}
        className={`${iconButtonClass()} disabled:opacity-60`}
      >
        <QrCodeIcon />
      </button>
    </>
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
      strokeWidth="1.8"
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
