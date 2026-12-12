import { useState } from "react";
import CommunityAboutPreview from "@/components/CommunityAboutPreview.jsx";
import HomeEntryIcon from "@/components/HomeEntryIcon.jsx";
import { useI18n } from "@/lib/i18n.js";

const TABS = [
  { id: "principal", label: "Tela principal" },
  { id: "sobre", label: "Tela Sobre" },
];

export default function CommunityCreatePreview({ nome, sigla, logo, sobre }) {
  const { t } = useI18n();
  const [tab, setTab] = useState("principal");
  const title = String(nome || "").trim() || t("Nova comunidade");
  const acronym = String(sigla || "").trim() || title.slice(0, 2).toUpperCase();

  return (
    <div className="mt-4 space-y-4">
      <p className="text-xs leading-relaxed text-ink-soft">
        {t("Veja como a comunidade aparece no aplicativo. As configurações podem ser alteradas depois.")}
      </p>
      <div
        role="tablist"
        aria-label={t("Prévia")}
        className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-card p-1"
      >
        {TABS.map((item) => {
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(item.id)}
              className={`min-h-9 rounded-lg px-1.5 text-[0.65rem] font-medium leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                selected ? "bg-pine text-white shadow-sm" : "text-ink-soft hover:bg-paper hover:text-ink"
              }`}
            >
              {t(item.label)}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        className="overflow-hidden rounded-[1.35rem] border border-line bg-card shadow-sm"
      >
        {tab === "principal" ? <HomePreview nome={title} t={t} /> : null}
        {tab === "sobre" ? (
          <AboutScreenPreview nome={title} sigla={acronym} logo={logo} sobre={sobre} t={t} />
        ) : null}
      </div>
    </div>
  );
}

function HomePreview({ nome, t }) {
  return (
    <div className="pointer-events-none flex flex-col bg-paper">
      <header className="flex h-11 items-center gap-2 bg-pine px-4 text-white">
        <h4 className="min-w-0 flex-1 truncate text-lg font-semibold leading-tight">{nome}</h4>
        <div className="flex shrink-0 items-center gap-0.5 text-white/90">
          <SearchIcon />
          <KebabIcon />
        </div>
      </header>
      <div className="px-5 py-10 text-center">
        <p className="text-sm font-medium text-ink">{t("Nenhuma música ainda")}</p>
        <p className="mx-auto mt-1 max-w-[14rem] text-xs leading-relaxed text-ink-soft">
          {t("Nenhuma música disponível no catálogo.")}
        </p>
      </div>
      <nav className="grid grid-cols-3 border-t border-line bg-card">
        <span className="flex h-12 flex-col items-center justify-center gap-0.5 text-[0.65rem] font-medium text-ink-soft">
          {t("Início")}
        </span>
        <span className="flex h-12 flex-col items-center justify-center gap-0.5 text-[0.65rem] font-medium text-pine">
          <HomeEntryIcon id="letras" className="h-4 w-4" />
          {t("Letras")}
        </span>
        <span className="flex h-12 flex-col items-center justify-center gap-0.5 text-[0.65rem] font-medium text-ink-soft">
          <MoreIcon />
          {t("Mais+")}
        </span>
      </nav>
    </div>
  );
}

function AboutScreenPreview({ nome, sigla, logo, sobre, t }) {
  return (
    <div className="pointer-events-none flex flex-col bg-paper">
      <header className="flex h-11 items-center gap-1 bg-pine px-2 text-white">
        <span className="inline-flex h-8 w-8 items-center justify-center text-lg leading-none text-white/85">‹</span>
        <h4 className="min-w-0 truncate text-base font-semibold leading-tight">{t("Sobre a comunidade")}</h4>
      </header>
      <CommunityAboutPreview nome={nome} sigla={sigla} logoSrc={logo} aboutHtml={sobre} compact />
    </div>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.8-3.8" />
    </svg>
  );
}

function KebabIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="currentColor">
      <circle cx="12" cy="5" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="12" cy="19" r="1.5" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <path d="M17.5 14v7M14 17.5h7" />
    </svg>
  );
}
