import { Link, useLocation } from "react-router-dom";
import AdminConfigBadge from "@/components/AdminConfigBadge.jsx";
import PageHeader from "@/components/PageHeader.jsx";
import { useI18n } from "@/lib/i18n.js";
import { useShowsAdminUi } from "@/lib/adminUiPreview.js";
import { useActiveCommunity } from "@/lib/communities.js";
import { ADMIN_OPTIONS } from "@/pages/AdminPage.jsx";

export const COMMUNITY_OPTIONS = [
  {
    id: "conectadas",
    label: "Conectadas",
    description: "Buscar por código, QR Code e trocar de comunidade",
    to: "/communities/connected",
    icon: ConnectedSectionIcon,
  },
  {
    id: "minhas",
    label: "Minhas comunidades",
    description: "Criar e gerenciar comunidades neste aparelho",
    to: "/communities/mine",
    icon: MineSectionIcon,
  },
  {
    id: "configuracoes",
    label: "Configurações da comunidade",
    description: "Atualização, compartilhamento, logo e áudio",
    adminHint: true,
    to: "/communities/settings",
    icon: SettingsSectionIcon,
  },
];

const HIDDEN_COMMUNITY_ADMIN_OPTION_IDS = new Set([
  "explorar-categorias",
  "categorias",
  "planos",
  "importers",
  "download",
  "chat-ia",
]);

export const COMMUNITY_ADMIN_OPTIONS = ADMIN_OPTIONS.filter(
  (option) => !HIDDEN_COMMUNITY_ADMIN_OPTION_IDS.has(option.id),
);

export default function CommunitiesPage() {
  const { t } = useI18n();
  const location = useLocation();
  const showAdminOptions = useShowsAdminUi();
  const active = useActiveCommunity();
  return (
    <>
      <PageHeader
        title="Comunidades"
        backTo="/more"
        backLabel="Voltar para Mais+"
      />
      <p className="border-b border-line bg-paper px-4 py-2 text-xs text-ink-soft">
        {t("Comunidade: {name}", { name: active.nome })}
      </p>
      <Section title={t("Comunidade")}>
        {COMMUNITY_OPTIONS.map((option) => (
          <OptionRow
            key={option.id}
            option={option}
            iconClass="text-teal-600"
            state={location.state}
            badge={option.adminHint && showAdminOptions ? <AdminConfigBadge /> : null}
          />
        ))}
      </Section>
      {showAdminOptions ? (
        <Section title={t("Admin")}>
          {COMMUNITY_ADMIN_OPTIONS.map((option) => (
            <OptionRow
              key={option.id}
              option={option}
              iconClass="text-pine"
              state={location.state}
            />
          ))}
        </Section>
      ) : null}
    </>
  );
}

function Section({ title, children }) {
  return (
    <section className="border-b border-line/80 last:border-b-0">
      <h2 className="px-4 pb-1.5 pt-4 text-[0.6875rem] font-semibold uppercase tracking-wide text-ink-soft">
        {title}
      </h2>
      <ul>{children}</ul>
    </section>
  );
}

function OptionRow({ option, iconClass, state, badge = null }) {
  const { t } = useI18n();
  const Icon = option.icon;
  return (
    <li className="border-b border-line/80 last:border-b-0">
      <Link
        to={option.to}
        state={state}
        className="flex min-h-14 w-full min-w-0 items-stretch gap-3 px-4 py-3 text-left hover:bg-paper"
      >
        <span className={`flex w-[3ch] shrink-0 items-center justify-center self-center ${iconClass}`}>
          <Icon />
        </span>
        <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
        <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
          <span className="min-w-0 flex-1">
            <span className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="truncate text-[0.9375rem] font-medium text-ink">{t(option.label)}</span>
              {badge}
            </span>
            {option.description ? (
              <span className="mt-0.5 block truncate text-xs leading-snug text-ink-soft">
                {t(option.description)}
              </span>
            ) : null}
          </span>
          <span aria-hidden className="text-lg leading-none text-ink-soft">
            ›
          </span>
        </span>
      </Link>
    </li>
  );
}

function ConnectedSectionIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" strokeLinecap="round" />
    </svg>
  );
}

function MineSectionIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
      <rect x="3" y="3" width="18" height="18" rx="3" />
    </svg>
  );
}

function SettingsSectionIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" strokeLinecap="round" />
    </svg>
  );
}
