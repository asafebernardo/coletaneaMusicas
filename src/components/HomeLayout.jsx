import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { canManageSongs } from "@/lib/songs.js";
import { useExperimentalHome } from "@/lib/experimentalHome.js";
import { getAccentHex, useAccent, useTheme } from "@/lib/theme.js";
import { useIsWebLayout, useMobileChrome } from "@/lib/webLayout.js";

const barItem =
  "flex h-14 flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine landscape-mobile:h-10 landscape-mobile:flex-row landscape-mobile:gap-1.5";
const barOn = "text-pine";
const barOff = "text-ink-soft hover:text-ink";

const MORE_PATHS = new Set([
  "/mais",
  "/categorias",
  "/compartilhamento",
  "/favoritos",
  "/sobre",
  "/versoes",
  "/configuracoes",
  "/temas",
  "/admin",
  "/admin/previews",
  "/admin/configuracoes",
  "/inicio",
]);

function pageRank(pathname) {
  if (pathname === "/") return 0;
  if (pathname === "/mais") return 1;
  return 1 + pathname.split("/").filter(Boolean).length;
}

export default function HomeLayout() {
  const canManage = canManageSongs() && !useMobileChrome();
  const { visible: experimentalHome } = useExperimentalHome();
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
  const theme = useTheme();
  const accent = useAccent();
  const activeColor = getAccentHex(theme, accent);
  const web = useIsWebLayout() && !useMobileChrome();
  const isPlaylistActive = pathname === "/previsualizacao";
  const isMoreActive = MORE_PATHS.has(pathname) ||
    pathname.startsWith("/categorias/") || pathname.startsWith("/admin/") ||
    pathname.startsWith("/temas/") || pathname.startsWith("/configuracoes/");
  const isCatalog = !isMoreActive;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        <div key={pathname} className={direction}>
          <Outlet />
        </div>
      </div>

      {web ? null : <div className="relative shrink-0">
        {canManage && isCatalog && !(experimentalHome && pathname === "/") ? (
          <div className="flex justify-end border-t border-line bg-card px-3 py-1">
            <div className="inline-flex h-9 items-center rounded-full border border-line bg-card p-0.5">
              <Link
                to="/musicas/nova"
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
              >
                <PlusIcon />
                Nova
              </Link>
            </div>
          </div>
        ) : null}

        <nav
          aria-label="Navegação principal"
          data-accent={accent}
          className="grid shrink-0 grid-cols-3 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]"
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) => `${barItem} ${isActive ? barOn : barOff}`}
            style={({ isActive }) => (isActive ? { color: activeColor } : undefined)}
            aria-label="Louvor"
          >
            <PraiseIcon />
            Louvor
          </NavLink>
          <NavLink
            to="/previsualizacao"
            className={() => `${barItem} ${isPlaylistActive ? barOn : barOff}`}
            style={() => (isPlaylistActive ? { color: activeColor } : undefined)}
            aria-label="Playlists"
          >
            <PlaylistIcon />
            Playlists
          </NavLink>
          <NavLink
            to="/mais"
            className={() => `${barItem} ${isMoreActive ? barOn : barOff}`}
            style={() => (isMoreActive ? { color: activeColor } : undefined)}
            aria-label="Mais+"
          >
            <MoreIcon />
            Mais+
          </NavLink>
        </nav>
      </div>}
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

function PlaylistIcon() {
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
      <path d="M4 6h9M4 11h7M4 16h6" />
      <path d="m16 13 5 3-5 3z" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-3.5 w-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}
