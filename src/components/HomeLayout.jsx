import { useEffect, useRef } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useI18n } from "@/lib/i18n.js";
import { getAccentHex, useAccent, useTheme } from "@/lib/theme.js";
import { useIsWebLayout, useMobileChrome } from "@/lib/webLayout.js";

const barItem =
  "flex h-14 flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine landscape-mobile:h-10 landscape-mobile:flex-row landscape-mobile:gap-1.5";
const barOn = "text-pine";
const barOff = "text-ink-soft hover:text-ink";

const MORE_PATHS = new Set([
  "/more",
  "/projection",
  "/categories",
  "/share",
  "/favorites",
  "/previews",
  "/about",
  "/about/cantavi",
  "/about/community",
  "/communities",
  "/versions",
  "/settings",
  "/themes",
  "/category-themes",
  "/standard-themes",
  "/admin",
  "/admin/previews",
  "/admin/settings",
  "/start",
]);

function pageRank(pathname) {
  if (pathname === "/") return 0;
  if (pathname === "/more") return 1;
  return 1 + pathname.split("/").filter(Boolean).length;
}

export default function HomeLayout() {
  const { pathname, state } = useLocation();
  const rank = pageRank(pathname);
  const previousRank = useRef(rank);
  const direction = state?.fromSong
    ? "list-back"
    : rank > previousRank.current
      ? "page-forward"
      : rank < previousRank.current
        ? "page-back"
        : "page-enter";
  useEffect(() => {
    previousRank.current = rank;
  }, [rank]);
  const { t } = useI18n();
  const theme = useTheme();
  const accent = useAccent();
  const activeColor = getAccentHex(theme, accent);
  const web = useIsWebLayout() && !useMobileChrome();
  const isMoreActive = MORE_PATHS.has(pathname) ||
    pathname.startsWith("/themes/") || pathname.startsWith("/settings/") ||
    pathname.startsWith("/admin/") || pathname.startsWith("/categories/") ||
    pathname.startsWith("/about");

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        <div key={pathname} className={direction}>
          <Outlet />
        </div>
      </div>
      {web ? null : (
        <nav
          aria-label={t("Navegação principal")}
          data-accent={accent}
          className="grid shrink-0 grid-cols-2 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]"
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) => `${barItem} ${isActive ? barOn : barOff}`}
            style={({ isActive }) => (isActive ? { color: activeColor } : undefined)}
            aria-label={t("Músicas")}
          >
            <PraiseIcon />
            {t("Músicas")}
          </NavLink>
          <NavLink
            to="/more"
            className={() => `${barItem} ${isMoreActive ? barOn : barOff}`}
            style={() => (isMoreActive ? { color: activeColor } : undefined)}
            aria-label={t("Mais+")}
          >
            <MoreIcon />
            {t("Mais+")}
          </NavLink>
        </nav>
      )}
    </div>
  );
}

function PraiseIcon() {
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
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}

function MoreIcon() {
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
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <path d="M17.5 14v7" />
      <path d="M14 17.5h7" />
    </svg>
  );
}
