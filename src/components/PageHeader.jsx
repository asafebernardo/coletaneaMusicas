import { forwardRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useI18n } from "@/lib/i18n.js";
import { useWebApp } from "@/lib/webLayout.js";

export function useHeaderIconButtonClass() {
  const web = useWebApp();
  return (active = false) =>
    web
      ? `inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
          active ? "bg-pine text-white shadow-sm" : "text-ink-soft hover:bg-paper hover:text-ink"
        }`
      : `inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8 ${
          active ? "bg-white text-pine shadow-sm" : "text-white/90 hover:bg-white/15 hover:text-white"
        }`;
}

const PageHeader = forwardRef(function PageHeader(
  { title, subtitle, backTo, backLabel, onBack, badge, actions },
  ref,
) {
  const web = useWebApp();
  const { t } = useI18n();
  const titleText = t(title);
  const subtitleText = subtitle ? t(subtitle) : "";
  const backText = backLabel ? t(backLabel) : "";
  const showBack = Boolean(onBack || (backTo && !(web && (backTo === "/more" || backTo === "/"))));
  const backClass = web
    ? "-ml-2 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
    : "-ml-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8";
  const backControl = onBack ? (
    <button type="button" onClick={onBack} aria-label={backText} className={backClass}>
      <span aria-hidden className="text-xl leading-none">‹</span>
    </button>
  ) : (
    <Link to={backTo} aria-label={backText} className={backClass}>
      <span aria-hidden className="text-xl leading-none">‹</span>
    </Link>
  );

  if (web) {
    return (
      <header ref={ref} className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-line bg-card px-4">
        {showBack ? backControl : null}
        <div className="min-w-0 flex-1">
          <h1 className="flex min-w-0 items-center gap-2 text-sm font-semibold leading-tight text-ink">
            <span className="truncate">{titleText}</span>
            {badge}
          </h1>
          {subtitleText ? <p className="truncate text-xs text-ink-soft">{subtitleText}</p> : null}
        </div>
        {actions}
      </header>
    );
  }

  return (
    <header
      ref={ref}
      className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-pine-dark bg-pine px-4 text-white shadow-sm landscape-mobile:h-11"
    >
      {showBack ? backControl : null}
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <h1 className="min-w-0 truncate text-lg font-semibold leading-tight text-white landscape-mobile:text-base">
          {titleText}
        </h1>
        {badge}
      </div>
      {actions}
    </header>
  );
});

export default PageHeader;
