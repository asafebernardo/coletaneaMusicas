import { Link, useLocation } from "react-router-dom";
import { useI18n } from "@/lib/i18n.js";
import { moreMenuItems } from "@/lib/appMenu.js";
import { isBuiltInCommunity, useActiveCommunity } from "@/lib/communities.js";
import { getAccentHex, useAccent, useTheme } from "@/lib/theme.js";

const itemClass =
  "flex h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";

export default function WebSidebar() {
  const { pathname } = useLocation();
  const { t } = useI18n();
  const theme = useTheme();
  const accent = useAccent();
  const activeColor = getAccentHex(theme, accent);
  const more = moreMenuItems({ showAll: true });
  const community = useActiveCommunity();
  const shellName = isBuiltInCommunity(community) ? "Cantavi" : community.nome;
  const logoSrc = `${import.meta.env.BASE_URL || "/"}logo.jpeg`;

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-line bg-card">
      <Link
        to="/"
        className="flex items-center gap-3 px-4 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pine"
      >
        <img
          src={logoSrc}
          alt=""
          className="h-10 w-10 rounded-xl border border-line bg-white object-cover"
        />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-ink">{shellName}</span>
          <span className="block text-xs text-ink-soft">{t("Versão web")}</span>
        </span>
      </Link>

      <nav aria-label={t("Navegação principal")} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        <div className="space-y-1">
          <SidebarLink
            to="/"
            label={t("Músicas")}
            active={pathname === "/" || pathname.startsWith("/songs") || pathname.startsWith("/catalog")}
            activeColor={activeColor}
            icon={<PraiseIcon />}
          />
        </div>

        <div>
          <p className="px-3 pb-1 text-[0.6875rem] font-semibold uppercase tracking-wide text-ink-soft">
            {t("Mais")}
          </p>
          <div className="space-y-1">
            {more.map((option) => (
              <SidebarLink
                key={option.id}
                to={option.to}
                label={t(option.label)}
                active={pathname === option.to || pathname.startsWith(`${option.to}/`)}
                activeColor={activeColor}
                icon={<MoreItemIcon id={option.id} />}
              />
            ))}
          </div>
        </div>
      </nav>
    </aside>
  );
}

function SidebarLink({ to, label, active, activeColor, icon }) {
  return (
    <Link
      to={to}
      className={`${itemClass} ${active ? "" : "text-ink-soft hover:bg-paper hover:text-ink"}`}
      style={active ? { color: activeColor, backgroundColor: "rgb(var(--paper))" } : undefined}
      aria-current={active ? "page" : undefined}
    >
      {icon}
      <span className="truncate">{label}</span>
    </Link>
  );
}

function MoreItemIcon({ id }) {
  if (id === "playlists") return <PlaylistIcon />;
  if (id === "comunidades") return <CommunityIcon />;
  if (id === "admin") return <AdminIcon />;
  if (id === "projecao") return <ProjectionIcon />;
  if (id === "configuracoes") return <SettingsIcon />;
  if (id === "favoritos") return <StarIcon />;
  if (id === "informacoes" || id === "sobre-cantavi") return <InfoIcon />;
  if (id === "sobre-comunidade") return <CommunityIcon />;
  if (id === "categorias-temas") return <CollectionIcon />;
  if (id === "versoes") return <VersionIcon />;
  return <CollectionIcon />;
}

function CommunityIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="3" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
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

function PraiseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}

function PlaylistIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6h9M4 11h7M4 16h6" />
      <path d="m16 13 5 3-5 3z" />
    </svg>
  );
}

function CollectionIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5.5h16M4 12h16M4 18.5h16" />
      <circle cx="7" cy="5.5" r="1" fill="currentColor" />
      <circle cx="7" cy="12" r="1" fill="currentColor" />
      <circle cx="7" cy="18.5" r="1" fill="currentColor" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <circle cx="12" cy="8" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ThemeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H10l2 2h5.5A2.5 2.5 0 0 1 20 9.5v7A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5Z" />
    </svg>
  );
}

function VersionIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3.5 2.64 5.35 5.91.86-4.28 4.17 1.01 5.89L12 16.99l-5.28 2.78 1.01-5.89-4.28-4.17 5.91-.86L12 3.5Z" />
    </svg>
  );
}

function AdminIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3 4.5 6v5.5c0 4.5 3.2 7.7 7.5 9.5 4.3-1.8 7.5-5 7.5-9.5V6L12 3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" />
    </svg>
  );
}

