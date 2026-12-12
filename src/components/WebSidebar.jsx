import { Link, useLocation } from "react-router-dom";
import { useAdminUiViewToggle } from "@/components/AdminUiPreviewFab.jsx";
import { useI18n } from "@/lib/i18n.js";
import { useCanAdministerCommunity } from "@/lib/communityAccess.js";
import { groupedMoreMenuItems } from "@/lib/appMenu.js";
import { MoreMenuIcon } from "@/components/MoreMenuIcon.jsx";
import { useShowsAdminUi } from "@/lib/adminUiPreview.js";
import { useVersionsPreference } from "@/lib/versionsPreference.js";
import HomeEntryIcon from "@/components/HomeEntryIcon.jsx";
import { isBuiltInCommunity, useActiveCommunity } from "@/lib/communities.js";
import { homeNavIsActive, useHomeNav } from "@/lib/experimentalHome.js";
import { getAccentHex, useAccent, useResolvedTheme } from "@/lib/theme.js";

const itemClass =
  "flex h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";

export default function WebSidebar() {
  const { pathname } = useLocation();
  const { t } = useI18n();
  const theme = useResolvedTheme();
  const accent = useAccent();
  const activeColor = getAccentHex(theme, accent);
  const canAdminister = useCanAdministerCommunity();
  const showAdminMenu = useShowsAdminUi();
  const { adminView, onToggle } = useAdminUiViewToggle();
  const { visible: showVersionNotes } = useVersionsPreference();
  const moreSections = groupedMoreMenuItems({
    showAll: true,
    showProjection: true,
    showAdmin: showAdminMenu,
    showVersions: showVersionNotes,
  });
  const community = useActiveCommunity();
  const homeNav = useHomeNav();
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
            label={t("Início")}
            active={pathname === "/"}
            activeColor={activeColor}
            icon={<HomeIcon />}
          />
          <SidebarLink
            to={homeNav.to}
            label={t(homeNav.label)}
            active={homeNavIsActive(pathname, homeNav.to)}
            activeColor={activeColor}
            icon={<HomeEntryIcon id={homeNav.id} />}
          />
        </div>

        {moreSections.map((section) => (
          <div key={section.id}>
            <p className="px-3 pb-1 text-[0.6875rem] font-semibold uppercase tracking-wide text-ink-soft">
              {t(section.title)}
            </p>
            <div className="space-y-1">
              {section.items.map((option) => (
                <SidebarLink
                  key={option.id}
                  to={option.to}
                  label={t(option.label)}
                  active={pathname === option.to || pathname.startsWith(`${option.to}/`)}
                  activeColor={activeColor}
                  icon={<MoreMenuIcon id={option.id} />}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {canAdminister ? (
        <div className="shrink-0 border-t border-line px-3 py-3">
          <button
            type="button"
            onClick={onToggle}
            aria-pressed={adminView}
            className="flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-line bg-paper px-3 text-left text-sm font-medium text-ink hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            aria-label={
              adminView
                ? t("Alternar para visualização de cliente")
                : t("Alternar para visualização de administrador")
            }
          >
            <span className="truncate">
              {adminView ? t("Visualização de administrador") : t("Visualização de cliente")}
            </span>
            <span className="shrink-0 rounded-full bg-card px-2 py-0.5 text-[0.6875rem] font-semibold text-ink-soft">
              {adminView ? t("Cliente") : t("Admin")}
            </span>
          </button>
        </div>
      ) : null}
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

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 10.5 12 4l8 6.5V20a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20z" />
      <path d="M9.5 21.5v-7h5v7" />
    </svg>
  );
}



