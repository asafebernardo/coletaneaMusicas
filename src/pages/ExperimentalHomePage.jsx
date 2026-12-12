import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import HomeEntryIcon from "@/components/HomeEntryIcon.jsx";
import { APP_DESCRIPTION } from "@/data/appDescription.js";
import { LANGUAGE_OPTIONS, useI18n } from "@/lib/i18n.js";
import { canAdministerCommunity } from "@/lib/communityAccess.js";
import { getActiveCommunity, setCommunityHomePadrao } from "@/lib/communities.js";
import { useIsWebLayout } from "@/lib/webLayout.js";
import {
  consumeHomeEntry,
  HOME_ENTRY_CONSUMED_KEY,
  readHomeEntry,
  writeHomeEntry,
} from "@/lib/experimentalHome.js";

const options = [
  { id: "letras", label: "Letras", description: "Consulte as letras das músicas.", to: "/catalog/lyrics" },
  { id: "cifras", label: "Cifras", description: "Consulte as cifras das músicas.", unavailable: "Em breve" },
  { id: "projecao", label: "Projeção", description: "Apresente as músicas na tela.", unavailable: "Em breve" },
  { id: "playlists", label: "Playlists", description: "Ouça as músicas e suas melodias.", to: "/previews" },
];

const tileClass =
  "min-h-32 rounded-2xl border border-line bg-paper p-4 text-left text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";
const actionClass =
  "inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";

function readableHomeEntry() {
  const saved = options.find((item) => item.id === readHomeEntry(localStorage, getActiveCommunity()));
  return saved && !saved.unavailable ? saved.id : "";
}

function pendingHomeEntry() {
  const saved = options.find((item) => item.id === readHomeEntry(localStorage, getActiveCommunity()));
  if (!saved?.to) return null;
  try {
    if (sessionStorage.getItem(HOME_ENTRY_CONSUMED_KEY) === "1") return null;
  } catch {
    return null;
  }
  return saved;
}

export default function ExperimentalHomePage() {
  const { t } = useI18n();
  const web = useIsWebLayout();
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState(readableHomeEntry);
  const [defaultId, setDefaultId] = useState(readableHomeEntry);
  const [opening, setOpening] = useState(() => Boolean(pendingHomeEntry()));
  const selected = options.find((item) => item.id === selectedId);

  useEffect(() => {
    const saved = pendingHomeEntry();
    if (!saved) {
      setOpening(false);
      return;
    }
    consumeHomeEntry(sessionStorage);
    navigate(saved.to, { replace: true });
  }, [navigate]);

  const setAsDefault = () => {
    if (!selected) return;
    try {
      const community = getActiveCommunity();
      writeHomeEntry(selected.id, localStorage, community.id);
      setDefaultId(selected.id);
      if (
        (selected.id === "letras" || selected.id === "cifras") &&
        canAdministerCommunity(community) &&
        community.origem === "local"
      ) {
        setCommunityHomePadrao(community.id, selected.id);
      }
    } catch (error) {
      console.error("Falha ao salvar atalho da home:", error);
    }
  };

  if (opening) return null;

  return (
    <main className="flex h-full min-h-0 flex-col overflow-y-auto px-4 py-6">
      <div className="my-auto w-full">
      <div className="text-center">
        <img
          src={`${import.meta.env.BASE_URL || "/"}logo.jpeg`}
          alt="Logo Cantavi"
          className="mx-auto h-20 w-20 rounded-2xl border border-line bg-white object-cover shadow-sm"
        />
        <h1 className="mt-3 text-lg font-semibold text-ink">Cantavi</h1>
        <p className="mt-1 text-xs text-ink-soft">{t("Versão {versao}", { versao: APP_DESCRIPTION.versao })}</p>
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">{t("Letras, cifras e áudio para bandas e músicos.")}</p>
      </div>
      <nav aria-label="Acessos da home" className={`mt-5 grid gap-3 ${web ? "grid-cols-4" : "grid-cols-2"}`}>
        {options.map((option) => {
          const blocked = Boolean(option.unavailable);
          const active = !blocked && selectedId === option.id;
          return (
            <button
              key={option.id}
              type="button"
              disabled={blocked}
              aria-pressed={blocked ? undefined : active}
              onClick={() => setSelectedId(option.id)}
              className={`${tileClass} ${blocked ? "cursor-not-allowed opacity-60" : "hover:bg-card"} ${active ? "border-pine ring-2 ring-pine" : ""}`}
            >
              <HomeEntryIcon id={option.id} className="h-6 w-6 text-pine" />
              <span className="mt-2 block text-sm font-semibold">{t(option.label)}</span>
              <span className="mt-1 block text-xs text-ink-soft">{t(option.description)}</span>
              {option.unavailable ? <span className="mt-2 block text-xs font-medium text-ink-soft">{t(option.unavailable)}</span> : null}
            </button>
          );
        })}
      </nav>
      {selected ? (
        <div className="mx-auto mt-6 max-w-md border-t border-line pt-4">
          <div className="flex gap-2">
            {selected.to ? (
              <Link
                to={selected.to}
                aria-label={`${t("Acessar")} ${t(selected.label)}`}
                className={`${actionClass} bg-pine text-white hover:bg-pine-dark`}
              >
                <EnterIcon />
                {t("Acessar")}
              </Link>
            ) : (
              <button type="button" disabled className={`${actionClass} cursor-not-allowed border border-line bg-card text-ink-soft`}>
                <EnterIcon />
                {t("Acessar")}
              </button>
            )}
            <button
              type="button"
              onClick={setAsDefault}
              aria-pressed={defaultId === selected.id}
              aria-label={`${t("Padrão")} · ${t("No próximo acesso")}`}
              className={`${actionClass} border ${
                defaultId === selected.id
                  ? "border-pine bg-pine/15 text-pine"
                  : "border-line bg-card text-ink hover:bg-paper"
              }`}
            >
              <PinIcon />
              {t("Padrão")}
            </button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-center text-[0.6875rem] text-ink-soft">
            <span>{selected.to ? t("Abrir agora") : t("Em breve")}</span>
            <span>{t("No próximo acesso")}</span>
          </div>
        </div>
      ) : null}
      <div className="mt-4 flex justify-center">
        <HomeLanguageControl />
      </div>
      </div>
    </main>
  );
}

function HomeLanguageControl() {
  const { t, preference, setLanguagePreference } = useI18n();
  const current = LANGUAGE_OPTIONS.find((item) => item.value === preference) ?? LANGUAGE_OPTIONS[0];
  const cycleLanguage = () => {
    const index = LANGUAGE_OPTIONS.findIndex((item) => item.value === preference);
    const next = LANGUAGE_OPTIONS[(Math.max(index, 0) + 1) % LANGUAGE_OPTIONS.length];
    setLanguagePreference(next.value);
  };
  return (
    <button
      type="button"
      onClick={cycleLanguage}
      aria-label={t("Idioma")}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-card px-3 text-xs font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
    >
      <GlobeIcon />
      {current.labelKey ? t(current.labelKey) : current.label}
    </button>
  );
}

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 shrink-0 text-ink-soft" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18" />
      <path d="M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}

function EnterIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <path d="m10 17 5-5-5-5" />
      <path d="M15 12H3" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

