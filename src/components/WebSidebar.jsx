import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAdminUiViewToggle, viewLabel } from "@/components/AdminUiPreviewFab.jsx";
import { useI18n } from "@/lib/i18n.js";
import { useCanAdministerCommunity } from "@/lib/communityAccess.js";
import { groupedMoreMenuItems } from "@/lib/appMenu.js";
import { MoreMenuIcon } from "@/components/MoreMenuIcon.jsx";
import { useShowsAdminUi } from "@/lib/adminUiPreview.js";
import { useVersionsPreference } from "@/lib/versionsPreference.js";
import HomeEntryIcon from "@/components/HomeEntryIcon.jsx";
import { isBuiltInCommunity, useActiveCommunity } from "@/lib/communities.js";
import { getAccentHex, useAccent, useResolvedTheme } from "@/lib/theme.js";
import { GOOGLE_ACCOUNT_EVENT, GOOGLE_ACCOUNT_KEY, readGoogleAccount } from "@/lib/googleAccount.js";
import { useCommunitySwitcher } from "@/lib/useCommunitySwitcher.js";
import { useCustomerPlan } from "@/lib/customerPlan.js";
import { COMMUNITY_ADMIN_OPTIONS, COMMUNITY_OPTIONS } from "@/pages/CommunitiesPage.jsx";

const itemClass =
  "flex h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";

export default function WebSidebar() {
  const { pathname } = useLocation();
  const { t } = useI18n();
  const theme = useResolvedTheme();
  const accent = useAccent();
  const activeColor = getAccentHex(theme, accent);
  const canAdminister = useCanAdministerCommunity();
  const { canUseProjection, planId } = useCustomerPlan();
  const showAdminMenu = useShowsAdminUi();
  const { adminView, viewMode, nextViewMode, onToggle } = useAdminUiViewToggle();
  const { visible: showVersionNotes } = useVersionsPreference();
  const { communities, active: activeCommunity, openCommunity, download: communityDownload } = useCommunitySwitcher();
  const [account, setAccount] = useState(readGoogleAccount);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [communityMenuOpen, setCommunityMenuOpen] = useState(false);
  const accountMenuRef = useRef(null);
  const communityMenuRef = useRef(null);
  const moreSections = groupedMoreMenuItems({
    showAll: true,
    showProjection: true,
    showAdmin: showAdminMenu,
    showVersions: showVersionNotes,
  }).map((section) => ({
    ...section,
    items: section.items.filter((option) =>
      option.id !== "projecao" &&
      (showAdminMenu || !["favoritos", "categorias-temas"].includes(option.id)),
    ),
  })).filter((section) =>
    section.items.length > 0 &&
    (showAdminMenu || section.id !== "ferramentas"),
  );
  const community = useActiveCommunity();
  const customerPlan = planLabel(planId);
  const shellName = isBuiltInCommunity(community) ? "Cantavi" : community.nome;
  const logoSrc = `${import.meta.env.BASE_URL || "/"}logo.jpeg`;

  useEffect(() => {
    const syncAccount = () => setAccount(readGoogleAccount());
    window.addEventListener(GOOGLE_ACCOUNT_EVENT, syncAccount);
    window.addEventListener("storage", syncAccount);
    return () => {
      window.removeEventListener(GOOGLE_ACCOUNT_EVENT, syncAccount);
      window.removeEventListener("storage", syncAccount);
    };
  }, []);

  useEffect(() => {
    if (!accountMenuOpen) return undefined;
    const onPointerDown = (event) => {
      if (!accountMenuRef.current?.contains(event.target)) setAccountMenuOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setAccountMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [accountMenuOpen]);

  useEffect(() => {
    if (!communityMenuOpen) return undefined;
    const onPointerDown = (event) => {
      if (!communityMenuRef.current?.contains(event.target)) setCommunityMenuOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setCommunityMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [communityMenuOpen]);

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
            to="/catalog"
            label={t("Músicas")}
            active={pathname === "/catalog" || pathname.startsWith("/catalog/") || /^\/songs\/\d+$/.test(pathname)}
            activeColor={activeColor}
            icon={<HomeEntryIcon id="letras" />}
          />
          {canUseProjection ? (
            <SidebarLink
              to="/projection"
              label={t("Proje\u00e7\u00e3o")}
              active={pathname === "/projection" || pathname.startsWith("/projection/")}
              activeColor={activeColor}
              icon={<MoreMenuIcon id="projecao" />}
            />
          ) : null}
        </div>

        {showAdminMenu ? (
          <div>
            <p className="px-3 pb-1 text-[0.6875rem] font-semibold uppercase tracking-wide text-ink-soft">
              {t("Comunidade")}
            </p>
            <div className="space-y-1">
              {COMMUNITY_OPTIONS.map((option) => {
                const Icon = option.icon;
                return (
                  <SidebarLink
                    key={option.id}
                    to={option.to}
                    label={t(option.label)}
                    active={pathname === option.to || pathname.startsWith(`${option.to}/`)}
                    activeColor={activeColor}
                    icon={<Icon />}
                  />
                );
              })}
              {COMMUNITY_ADMIN_OPTIONS.map((option) => {
              const Icon = option.icon;
              return (
                <SidebarLink
                  key={option.id}
                  to={option.to}
                  label={t(option.label)}
                  active={pathname === option.to || pathname.startsWith(`${option.to}/`)}
                  activeColor={activeColor}
                  icon={<Icon />}
                />
              );
              })}
            </div>
          </div>
        ) : null}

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
                  icon={option.icon ? <option.icon /> : <MoreMenuIcon id={option.id} />}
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
            aria-label={t("Alternar visualiza\u00e7\u00e3o")}
          >
            <span className="truncate">
              {t("Visualiza\u00e7\u00e3o", { mode: viewLabel(viewMode, t) })}
            </span>
            <span className="shrink-0 rounded-full bg-card px-2 py-0.5 text-[0.6875rem] font-semibold text-ink-soft">
              {viewLabel(viewMode, t)}
            </span>
          </button>
        </div>
      ) : null}
      {communities.length > 1 ? (
        <div ref={communityMenuRef} className="relative shrink-0 border-t border-line px-3 py-3">
          {communityMenuOpen ? (
            <div role="menu" aria-label="Trocar comunidade" className="menu-pop absolute bottom-full left-3 right-3 z-40 mb-2 max-h-[min(60vh,24rem)] overflow-y-auto rounded-xl border border-line bg-card p-1 text-ink shadow-xl">
              {communities.map((community) => {
                const isActive = community.id === activeCommunity.id;
                return (
                  <button
                    key={community.id}
                    type="button"
                    role="menuitem"
                    disabled={isActive || Boolean(communityDownload)}
                    onClick={() => {
                      setCommunityMenuOpen(false);
                      void openCommunity(community);
                    }}
                    className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${isActive ? "bg-paper font-semibold text-pine" : "text-ink hover:bg-paper"} disabled:cursor-default`}
                  >
                    <span className="min-w-0 flex-1 truncate">{community.nome}</span>
                    {isActive ? <span className="shrink-0 text-[0.625rem] font-semibold uppercase tracking-wide">Aberta</span> : null}
                  </button>
                );
              })}
              {communityDownload ? <p className="px-3 py-2 text-xs text-ink-soft">{communityDownload.label} · {communityDownload.progress}%</p> : null}
            </div>
          ) : null}
          <div className="rounded-xl border border-line bg-paper px-3 py-2.5">
            <p className="text-[0.625rem] font-semibold uppercase tracking-wide text-ink-soft">Comunidade em uso</p>
            <div className="mt-1 flex min-w-0 items-center gap-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink">{activeCommunity.nome}</span>
                <span className="block truncate text-xs text-ink-soft">Código {activeCommunity.codigo}</span>
              </span>
              <button type="button" onClick={() => setCommunityMenuOpen((open) => !open)} aria-expanded={communityMenuOpen} aria-haspopup="menu" disabled={Boolean(communityDownload)} className="h-8 shrink-0 rounded-full bg-pine px-3 text-xs font-semibold text-white hover:bg-pine-dark disabled:opacity-60">Trocar</button>
            </div>
          </div>
        </div>
      ) : null}
      <div ref={accountMenuRef} className="relative shrink-0 border-t border-line px-3 py-3">
        {accountMenuOpen ? (
          <div role="menu" aria-label="Opções da conta" className="menu-pop absolute bottom-full left-3 right-3 z-40 mb-2 rounded-xl border border-line bg-card p-1 text-ink shadow-xl">
            <AccountMenuLink to="/account" onSelect={() => setAccountMenuOpen(false)}>Minha conta</AccountMenuLink>
            <div className="my-1 border-t border-line" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                localStorage.removeItem(GOOGLE_ACCOUNT_KEY);
                window.dispatchEvent(new Event(GOOGLE_ACCOUNT_EVENT));
                setAccount(null);
                setAccountMenuOpen(false);
              }}
              className="flex h-10 w-full items-center rounded-lg px-3 text-left text-sm font-medium text-danger hover:bg-danger-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              Desconectar
            </button>
          </div>
        ) : null}
        <button
          type="button"
          aria-label="Conta do usuário"
          aria-haspopup="menu"
          aria-expanded={accountMenuOpen}
          onClick={() => setAccountMenuOpen((open) => !open)}
          className="flex w-full min-w-0 items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
        >
          {account?.photo || account?.picture ? (
            <img src={account.photo || account.picture} alt="" className="h-9 w-9 shrink-0 rounded-full border border-line object-cover" />
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pine/10 text-sm font-semibold text-pine" aria-hidden="true">
              {(account?.nickname || account?.fullName || account?.name || account?.email || "U").trim().charAt(0).toLocaleUpperCase("pt-BR")}
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-ink">{account?.nickname || account?.fullName || account?.name || "Conta do usuário"}</span>
            <span className="block truncate text-xs text-ink-soft">Plano {customerPlan}</span>
          </span>
          <span aria-hidden="true" className="text-xs text-ink-soft">⋮</span>
        </button>
      </div>
    </aside>
  );
}

function planLabel(planId) {
  if (planId === "estudio") return "Estúdio";
  if (planId === "comunidade") return "Comunidade";
  if (planId === "teste-gratuito") return "Teste gratuito";
  return "Essencial";
}

function AccountMenuLink({ to, onSelect, children }) {
  return (
    <Link to={to} role="menuitem" onClick={onSelect} className="flex h-10 items-center rounded-lg px-3 text-sm text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine">
      {children}
    </Link>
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
