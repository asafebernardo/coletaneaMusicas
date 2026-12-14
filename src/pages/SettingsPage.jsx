import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LANGUAGE_OPTIONS, useI18n } from "@/lib/i18n.js";
import PageHeader from "@/components/PageHeader.jsx";
import { useMenuBackNavigation } from "@/lib/menuBack.js";
import VisualThemeSettings from "@/components/VisualThemeSettings.jsx";
import { useCreditsPreference } from "@/lib/creditsPreference.js";
import { MENU_SIZES, setMenuSize, useMenuSize } from "@/lib/menuSize.js";
import { useVersionsPreference } from "@/lib/versionsPreference.js";
import { applySongCatalog, reloadSongCatalog } from "@/api/songs.js";
import { writeHomeEntry } from "@/lib/experimentalHome.js";
import AdminConfigBadge, { AdminSectionTitle } from "@/components/AdminConfigBadge.jsx";
import AdminTokenSettings from "@/components/AdminTokenSettings.jsx";
import CommunitySharingSettings from "@/components/CommunitySharingSettings.jsx";
import SongMenuVisibilityAdminSettings from "@/components/SongMenuVisibilityAdminSettings.jsx";
import { useShowsAdminUi } from "@/lib/adminUiPreview.js";
import {
  showChronologyUserSettings,
  useChronologyMenuVisibility,
} from "@/lib/songMenuVisibility.js";
import {
  COMMUNITY_EVENT,
  communityMarkSrc,
  getActiveCommunity,
  listCommunities,
  readCommunityLogo,
  setCommunityHomePadrao,
  writeCommunityLogo,
} from "@/lib/communities.js";
import { messageForLogoError, prepareCommunityLogoDataUrl } from "@/lib/communityLogo.js";
import {
  COMMUNITY_VERSION_EVENT,
  readCommunityRelease,
  setCommunityAudioDownloads,
  setCommunityUpdateMode,
} from "@/lib/communityVersions.js";
import { clearOfflineAudio, syncOfflineAudio } from "@/lib/pwa.js";
import ChronologyToggle from "@/components/ChronologyToggle.jsx";
import {
  fontLimits,
  readDefaultSongView,
  readShowChronological,
  writeDefaultSongView,
  writeShowChronological,
} from "@/lib/songs.js";
import { useSongMetaDisplayPreference } from "@/lib/songMetaDisplayPreference.js";
import RepertoireAppearanceSettings from "@/components/RepertoireAppearanceSettings.jsx";
import {
  COLORBLIND_TYPES,
  LYRIC_SPACING,
  setColorblindType,
  setDefaultFontSize,
  setLargeTouchTargets,
  setLyricHighContrast,
  setLyricLetterSpacing,
  setLyricLineHeight,
  setReduceMotion,
  setSimplifiedUi,
  setUnderlineLinks,
  useAccessibilityPrefs,
} from "@/lib/accessibilityPrefs.js";
import {
  ACCENT_OPTIONS,
  setAccent,
  setEpilepsySafeMode,
  setHighContrast,
  setMonochrome,
  setReadingMode,
  useAccent,
  useEpilepsySafeMode,
  useHighContrast,
  useMonochrome,
  useReadingMode,
} from "@/lib/theme.js";
const SETTINGS_SECTIONS = [
  {
    id: "geral",
    label: "Geral",
    description: "Idioma, créditos e visualização das músicas",
    adminHint: "Inclui opções de administrador",
    to: "/settings/general",
    icon: GeneralSectionIcon,
  },
  {
    id: "temas",
    label: "Temas",
    description: "Aparência clara ou escura, cores e fundos do catálogo",
    to: "/settings/themes",
    icon: ThemeSectionIcon,
  },
  {
    id: "acessibilidade",
    label: "Acessibilidade",
    description: "Tamanho dos menus, contraste e modos de leitura",
    to: "/settings/accessibility",
    icon: AccessibilitySectionIcon,
  },
];

function SettingsHeader({ title, subtitle, backTo, backLabel }) {
  return <PageHeader title={title} subtitle={subtitle} backTo={backTo} backLabel={backLabel} />;
}

export default function SettingsPage({ embedded = false }) {
  const { t } = useI18n();
  const { backTo, backLabel } = useMenuBackNavigation();
  const location = useLocation();
  const showAdminOptions = useShowsAdminUi();
  return (
    <>
      {embedded ? null : <SettingsHeader
        title="Configurações"
        subtitle="Geral, temas e acessibilidade"
        backTo={backTo}
        backLabel={backLabel}
      />}
      <ul>
        {SETTINGS_SECTIONS.map((option) => {
          const Icon = option.icon;
          return (
            <li key={option.id} className="border-b border-line/80 last:border-b-0">
              <Link
                to={option.to}
                state={location.state}
                className="flex min-h-14 w-full min-w-0 items-stretch gap-3 px-4 py-3 text-left hover:bg-paper"
              >
                <span className="flex w-[3ch] shrink-0 items-center justify-center self-center text-violet-500">
                  <Icon />
                </span>
                <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
                <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="truncate text-[0.9375rem] font-medium text-ink">{t(option.label)}</span>
                      {option.adminHint && showAdminOptions ? <AdminConfigBadge /> : null}
                    </span>
                    <span className="mt-0.5 block truncate text-xs leading-snug text-ink-soft">
                      {t(option.description)}
                    </span>
                  </span>
                  <span aria-hidden className="text-lg leading-none text-ink-soft">
                    ›
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function SettingsGeneralPage() {
  const [defaultSongView, setDefaultSongView] = useState(readDefaultSongView);
  const showAdminOptions = useShowsAdminUi();
  return (
    <>
      <SettingsHeader title="Geral" subtitle="Preferências do aplicativo" backTo="/settings" backLabel="Voltar para Configurações" />
      <div className="space-y-5 px-4 py-4">
        <LanguageSettings />
        <GeneralSettings />
        <SongViewSettings defaultSongView={defaultSongView} setDefaultSongView={setDefaultSongView} />
        <SongMetaDisplaySettings />
        <ChronologySettings />
        {showAdminOptions ? (
          <AdminSettingsGroup>
            <SongMenuVisibilityAdminSettings />
            <AdminTokenSettings />
          </AdminSettingsGroup>
        ) : null}
      </div>
    </>
  );
}

export function SettingsThemesPage() {
  return (
    <>
      <SettingsHeader title="Temas" subtitle="Aparência e cores" backTo="/settings" backLabel="Voltar para Configurações" />
      <div className="space-y-5 px-4 py-4">
        <ThemeSettings />
      </div>
    </>
  );
}

export function SettingsAccessibilityPage() {
  return (
    <>
      <SettingsHeader title="Acessibilidade" subtitle="Leitura e tamanho dos controles" backTo="/settings" backLabel="Voltar para Configurações" />
      <div className="px-4 py-4">
        <AccessibilitySettings />
      </div>
    </>
  );
}

export function CommunitySettingsPanel({ communityId, hideLogo = false } = {}) {
  return (
    <>
      <CommunityUpdateSettings communityId={communityId} />
      <CommunityHomeSettings communityId={communityId} />
      <CommunitySharingSettings communityId={communityId} />
      {hideLogo ? null : <CommunityLogoSettings communityId={communityId} />}
      <CommunityAudioSettings communityId={communityId} />
    </>
  );
}

function communityForSettings(communityId) {
  if (communityId) {
    return listCommunities().find((item) => item.id === communityId) || getActiveCommunity();
  }
  return getActiveCommunity();
}

function CommunityLogoSettings({ communityId } = {}) {
  const { t } = useI18n();
  const inputRef = useRef(null);
  const [tick, setTick] = useState(0);
  const [error, setError] = useState("");
  const active = useMemo(() => communityForSettings(communityId), [communityId, tick]);
  const logo = useMemo(() => readCommunityLogo(active.id), [active.id, tick]);
  const appLogo = `${import.meta.env.BASE_URL || "/"}logo.jpeg`;
  const mark = communityMarkSrc(active.id) || appLogo;

  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener(COMMUNITY_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(COMMUNITY_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const onFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    prepareCommunityLogoDataUrl(file)
      .then((dataUrl) => {
        try {
          writeCommunityLogo(active.id, dataUrl);
        } catch {
          setError(t("Não foi possível salvar a logo desta comunidade."));
        }
      })
      .catch((error) => {
        setError(messageForLogoError(error, t));
      });
  };

  const removeLogo = () => {
    setError("");
    try {
      writeCommunityLogo(active.id, "");
    } catch {
      setError(t("Não foi possível remover a logo desta comunidade."));
    }
  };

  const showAdminOptions = useShowsAdminUi();

  return (
    <section className="rounded-2xl border border-line bg-paper/60 p-4">
      {showAdminOptions ? (
        <AdminSectionTitle title={t("Logo da comunidade")} className="mb-0" />
      ) : (
        <h2 className="text-sm font-semibold text-ink">{t("Logo da comunidade")}</h2>
      )}
      <p className="mt-0.5 text-xs text-ink-soft">
        {t("Imagem de {name}. Ela fica no centro do QR Code ao compartilhar esta comunidade.", { name: active.nome })}
      </p>
      <div className="mt-3 flex items-center gap-3">
        <img
          src={mark}
          alt={t("Logo de {name}", { name: active.nome })}
          className="h-16 w-16 shrink-0 rounded-xl border border-line bg-white object-cover"
        />
        <div className="flex min-w-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
          >
            {logo ? t("Trocar logo") : t("Adicionar logo")}
          </button>
          {logo ? (
            <button
              type="button"
              onClick={removeLogo}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-line bg-card px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              {t("Remover")}
            </button>
          ) : null}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        aria-label={t("Logo de {name}", { name: active.nome })}
        onChange={onFile}
      />
      {error ? <p role="alert" className="mt-3 text-sm text-danger">{error}</p> : null}
    </section>
  );
}

function CommunityUpdateSettings({ communityId } = {}) {
  const { t } = useI18n();
  const [tick, setTick] = useState(0);
  const active = useMemo(() => communityForSettings(communityId), [communityId, tick]);
  const release = useMemo(() => readCommunityRelease(active.id), [active.id, tick]);

  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener(COMMUNITY_EVENT, refresh);
    window.addEventListener(COMMUNITY_VERSION_EVENT, refresh);
    return () => {
      window.removeEventListener(COMMUNITY_EVENT, refresh);
      window.removeEventListener(COMMUNITY_VERSION_EVENT, refresh);
    };
  }, []);

  const showAdminOptions = useShowsAdminUi();

  return (
    <section className="rounded-2xl border border-line bg-paper/60 p-4">
      {showAdminOptions ? (
        <AdminSectionTitle title={t("Atualização da comunidade")} className="mb-0" />
      ) : (
        <h2 className="text-sm font-semibold text-ink">{t("Atualização da comunidade")}</h2>
      )}
      <p className="mt-0.5 text-xs text-ink-soft">
        {t("Automática aplica a versão publicada neste aparelho. Manual espera a confirmação.")}
      </p>
      <div
        className="mt-3 inline-flex h-9 items-center rounded-full border border-line bg-card p-0.5"
        role="group"
        aria-label={t("Atualização da comunidade")}
      >
        {[
          { value: "automatica", label: t("Automática") },
          { value: "manual", label: t("Manual") },
        ].map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={release.atualizacao === option.value}
            onClick={() => {
              const result = setCommunityUpdateMode(active.id, option.value);
              if (getActiveCommunity().id !== active.id) return;
              if (result?.songs) {
                applySongCatalog(result.songs);
                if (result.incluiAudio) syncOfflineAudio();
                else clearOfflineAudio();
              }
            }}
            className={`inline-flex h-8 items-center rounded-full px-3.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
              release.atualizacao === option.value ? "bg-pine text-white shadow-sm" : "text-ink-soft hover:text-ink"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </section>
  );
}

function CommunityHomeSettings({ communityId } = {}) {
  const { t } = useI18n();
  const [tick, setTick] = useState(0);
  const active = useMemo(() => communityForSettings(communityId), [communityId, tick]);
  const canEdit = active.origem === "local";

  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener(COMMUNITY_EVENT, refresh);
    return () => window.removeEventListener(COMMUNITY_EVENT, refresh);
  }, []);

  const showAdminOptions = useShowsAdminUi();

  return (
    <section className="rounded-2xl border border-line bg-paper/60 p-4">
      {showAdminOptions ? (
        <AdminSectionTitle title={t("Padrão da home")} className="mb-0" />
      ) : (
        <h2 className="text-sm font-semibold text-ink">{t("Padrão da home")}</h2>
      )}
      <p className="mt-0.5 text-xs text-ink-soft">
        {t("Quem entra nesta comunidade pelo compartilhamento abre Letras ou Cifras.")}
      </p>
      <div
        className="mt-3 inline-flex h-9 items-center rounded-full border border-line bg-card p-0.5"
        role="group"
        aria-label={t("Padrão da home")}
      >
        {[
          { value: "letras", label: t("Letras") },
          { value: "cifras", label: t("Cifras") },
        ].map((option) => (
          <button
            key={option.value}
            type="button"
            disabled={!canEdit}
            aria-pressed={active.homePadrao === option.value}
            onClick={() => {
              const next = setCommunityHomePadrao(active.id, option.value);
              if (getActiveCommunity().id !== active.id) return;
              writeHomeEntry(next.homePadrao, localStorage, active.id);
            }}
            className={`inline-flex h-8 items-center rounded-full px-3.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-60 ${
              active.homePadrao === option.value ? "bg-pine text-white shadow-sm" : "text-ink-soft hover:text-ink"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </section>
  );
}

function CommunityAudioSettings({ communityId } = {}) {
  const { t } = useI18n();
  const [tick, setTick] = useState(0);
  const active = useMemo(() => communityForSettings(communityId), [communityId, tick]);
  const release = useMemo(() => readCommunityRelease(active.id), [active.id, tick]);

  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener(COMMUNITY_EVENT, refresh);
    window.addEventListener(COMMUNITY_VERSION_EVENT, refresh);
    return () => {
      window.removeEventListener(COMMUNITY_EVENT, refresh);
      window.removeEventListener(COMMUNITY_VERSION_EVENT, refresh);
    };
  }, []);

  const toggle = () => {
    const enabled = !release.incluirAudio;
    setCommunityAudioDownloads(active.id, enabled);
    if (getActiveCommunity().id !== active.id) return;
    reloadSongCatalog();
    if (enabled) syncOfflineAudio();
    else clearOfflineAudio();
  };

  const showAdminOptions = useShowsAdminUi();

  return (
    <section className="rounded-2xl border border-line bg-paper/60 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          {showAdminOptions ? (
            <AdminSectionTitle title={t("Prévias de áudio nas versões")} className="mb-0" />
          ) : (
            <h2 className="text-sm font-semibold text-ink">{t("Prévias de áudio nas versões")}</h2>
          )}
          <p className="mt-0.5 text-xs text-ink-soft">
            {t("Ligado, {name} baixa as prévias ao atualizar. Desligado, a atualização traz só letras, cifras e vozes.", { name: active.nome })}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-label={t("Baixar prévias de áudio nas versões")}
          aria-checked={release.incluirAudio}
          onClick={toggle}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-line transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${release.incluirAudio ? "bg-pine" : "bg-card"}`}
        >
          <span className={`inline-block h-5 w-5 rounded-full shadow transition-transform ${release.incluirAudio ? "translate-x-[1.5rem] bg-white" : "translate-x-1 bg-ink-soft"}`} />
        </button>
      </div>
    </section>
  );
}

function GeneralSettings() {
  const { t } = useI18n();
  const { visible, setVisible, error } = useVersionsPreference();
  const { visible: showCredits, setVisible: setShowCredits, error: creditsError } = useCreditsPreference();
  return (
    <>
      <section className="rounded-2xl border border-line bg-paper/60 p-4">
        <SwitchRow
          label={t("Exibir autor, banda e ano")}
          description={t("Mostra autor e ano na lista e na música, e a banda em Playlists.")}
          tooltip={t("Só aparece quando a música tem autor, banda ou ano cadastrados.")}
          checked={showCredits}
          onChange={setShowCredits}
        />
        {creditsError ? <p role="alert" className="mt-3 text-sm text-danger">{t(creditsError)}</p> : null}
      </section>
      <section className="rounded-2xl border border-line bg-paper/60 p-4">
        <SwitchRow
          label={t("Exibir notas de versão")}
          description={t("Mostra o histórico do Cantavi e da comunidade em Versões e em Sobre.")}
          checked={visible}
          onChange={setVisible}
        />
        {error ? <p role="alert" className="mt-3 text-sm text-danger">{t(error)}</p> : null}
      </section>
    </>
  );
}

function LanguageSettings() {
  const { t, preference, setLanguagePreference } = useI18n();
  return (
    <section className="rounded-2xl border border-line bg-paper/60 p-4">
      <label htmlFor="settings-language" className="text-sm font-semibold text-ink">
        {t("Idioma")}
      </label>
      <p className="mt-0.5 text-xs text-ink-soft">{t("O aplicativo usa o idioma do aparelho até você escolher outro.")}</p>
      <select
        id="settings-language"
        value={preference}
        onChange={(event) => setLanguagePreference(event.target.value)}
        className="mt-3 h-10 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-pine"
      >
        {LANGUAGE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.labelKey ? t(option.labelKey) : option.label}
          </option>
        ))}
      </select>
    </section>
  );
}

function ThemeSettings() {
  const { t } = useI18n();
  const accent = useAccent();
  return (
    <>
      <RepertoireAppearanceSettings />
      <section className="rounded-2xl border border-line bg-paper/60 p-4">
        <div className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-ink">{t("Cor de destaque")}</h2>
            <p className="mt-0.5 text-xs text-ink-soft">{t("Personalize a cor principal dos botões, ícones e cifras do aplicativo")}</p>
          </div>
          <div role="radiogroup" aria-label={t("Cor de destaque")} className="flex flex-wrap items-center gap-3">
            {ACCENT_OPTIONS.map((option) => {
              const selected = accent === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={t(option.label)}
                  title={t(option.label)}
                  onClick={() => setAccent(option.id)}
                  style={{ backgroundColor: option.swatch }}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/15 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                    selected ? "scale-110 ring-2 ring-ink ring-offset-2 ring-offset-card" : "opacity-85 hover:scale-105 hover:opacity-100"
                  }`}
                >
                  {selected ? (
                    <svg viewBox="0 0 20 20" aria-hidden className="h-4 w-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m4.5 10.5 3.5 3.5 7.5-7.5" />
                    </svg>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </section>
      <VisualThemeSettings />
    </>
  );
}

function AccessibilitySettings() {
  const { t } = useI18n();
  const highContrast = useHighContrast();
  const readingMode = useReadingMode();
  const monochrome = useMonochrome();
  const epilepsySafeMode = useEpilepsySafeMode();
  const { size, error } = useMenuSize();
  const prefs = useAccessibilityPrefs();
  return (
    <section className="space-y-5 rounded-2xl border border-line bg-paper/60 p-4">
      <div>
        <p className="text-sm font-medium text-ink">{t("Tamanho dos menus")}</p>
        <p className="mt-0.5 text-xs text-ink-soft">{t("Aumenta textos e controles do aplicativo. A letra tem ajuste próprio.")}</p>
        <div role="group" aria-label={t("Tamanho dos menus")} className="mt-3 flex flex-wrap gap-2">
          {MENU_SIZES.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={size === option.value}
              onClick={() => setMenuSize(option.value)}
              className={`min-h-10 rounded-full border border-line px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                size === option.value ? "bg-pine text-white" : "bg-card text-ink hover:bg-paper"
              }`}
            >
              {t(option.label)}
            </button>
          ))}
        </div>
        {error ? <p role="alert" className="mt-3 text-sm text-danger">{error}</p> : null}
      </div>

      <DefaultFontSizeSlider t={t} value={prefs.defaultFontSize} onChange={setDefaultFontSize} />

      <div>
        <label htmlFor="lyric-line-height" className="text-sm font-medium text-ink">
          {t("Entrelinha da letra")}
        </label>
        <select
          id="lyric-line-height"
          value={prefs.lyricLineHeight}
          onChange={(event) => setLyricLineHeight(event.target.value)}
          className="mt-2 h-10 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-pine"
        >
          <option value={LYRIC_SPACING.line.normal}>{t("Padrão")}</option>
          <option value={LYRIC_SPACING.line.relaxed}>{t("Ampla")}</option>
          <option value={LYRIC_SPACING.line.loose}>{t("Muito ampla")}</option>
        </select>
      </div>

      <div>
        <label htmlFor="lyric-letter-spacing" className="text-sm font-medium text-ink">
          {t("Espaço entre letras")}
        </label>
        <select
          id="lyric-letter-spacing"
          value={prefs.lyricLetterSpacing}
          onChange={(event) => setLyricLetterSpacing(event.target.value)}
          className="mt-2 h-10 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-pine"
        >
          <option value={LYRIC_SPACING.letter.normal}>{t("Padrão")}</option>
          <option value={LYRIC_SPACING.letter.wide}>{t("Largo")}</option>
        </select>
      </div>

      <div>
        <label htmlFor="colorblind-type" className="text-sm font-medium text-ink">
          {t("Modo daltônico")}
        </label>
        <p className="mt-0.5 text-xs text-ink-soft">{t("Ajusta cores e marcas nas vozes, alertas e destaques para facilitar a distinção")}</p>
        <select
          id="colorblind-type"
          value={prefs.colorblindType}
          onChange={(event) => setColorblindType(event.target.value)}
          className="mt-2 h-10 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-pine"
        >
          <option value={COLORBLIND_TYPES.off}>{t("Desligado")}</option>
          <option value={COLORBLIND_TYPES.deuteranopia}>{t("Deuteranopia")}</option>
          <option value={COLORBLIND_TYPES.protanopia}>{t("Protanopia")}</option>
          <option value={COLORBLIND_TYPES.tritanopia}>{t("Tritanopia")}</option>
        </select>
      </div>

      <SwitchRow label={t("Alto contraste")} description={t("Texto e bordas mais fortes para facilitar a leitura")} checked={highContrast} onChange={setHighContrast} />
      <SwitchRow
        label={t("Alto contraste na letra e cifra")}
        description={t("Contraste forte só na música, sem alterar o restante do aplicativo")}
        checked={prefs.lyricContrast}
        onChange={setLyricHighContrast}
      />
      <SwitchRow label={t("Modo de leitura")} description={t("Tom âmbar que reduz a luz azul da tela")} checked={readingMode} onChange={setReadingMode} />
      <SwitchRow label={t("Modo monocromático")} description={t("Exibe todo o aplicativo em tons de cinza")} checked={monochrome} onChange={setMonochrome} />
      <SwitchRow label={t("Reduzir movimento")} description={t("Desativa animações e transições do aplicativo")} checked={prefs.reduceMotion} onChange={setReduceMotion} />
      <SwitchRow
        label={t("Modo anti-epilepsia")}
        description={t("Remove animações rápidas, piscadas e transições que possam causar desconforto")}
        checked={epilepsySafeMode}
        onChange={setEpilepsySafeMode}
      />
      <SwitchRow label={t("Alvos de toque maiores")} description={t("Aumenta a altura mínima de botões e itens de menu")} checked={prefs.largeTouch} onChange={setLargeTouchTargets} />
      <SwitchRow label={t("Sempre sublinhar links")} description={t("Deixa links do aplicativo sempre sublinhados")} checked={prefs.underlineLinks} onChange={setUnderlineLinks} />
      <SwitchRow label={t("Interface simplificada")} description={t("Oculta padrões e ornamentos decorativos dos fundos visuais")} checked={prefs.simplifiedUi} onChange={setSimplifiedUi} />
    </section>
  );
}

function DefaultFontSizeSlider({ t, value, onChange }) {
  return (
    <div>
      <label htmlFor="default-font-size" className="text-sm font-medium text-ink">
        {t("Tamanho padrão da letra")}
      </label>
      <p className="mt-0.5 text-xs text-ink-soft">{t("Usado ao abrir uma música (você ainda pode ajustar com − e + na tela da música).")}</p>
      <input
        id="default-font-size"
        type="range"
        min={fontLimits.min}
        max={fontLimits.max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-3 w-full accent-pine"
      />
      <p className="mt-1 text-xs text-ink-soft">
        {t("{size} px", { size: value })}
      </p>
    </div>
  );
}

function SongViewSettings({ defaultSongView, setDefaultSongView }) {
  const { t } = useI18n();
  const SONG_VIEWS = [
    { value: "letra", label: "Letra" },
    { value: "cifra", label: "Cifra" },
  ];

  return (
    <section className="rounded-2xl border border-line bg-paper/60 p-4">
      <div className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-ink">
            {t("Visualização padrão da música")}
          </h2>
          <p className="mt-0.5 text-xs text-ink-soft">
            {t("Usada ao abrir uma música; opções indisponíveis usam a visualização compatível.")}
          </p>
        </div>
        <div
          className="grid grid-cols-2 rounded-xl border border-line bg-card p-0.5"
          role="group"
          aria-label={t("Visualização padrão da música")}
        >
          {SONG_VIEWS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={defaultSongView === value}
              onClick={() => {
                setDefaultSongView(value);
                writeDefaultSongView(value);
              }}
              className={`h-9 rounded-lg px-2 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                defaultSongView === value
                  ? "bg-paper text-ink shadow-sm"
                  : "text-ink-soft hover:text-ink"
              }`}
            >
              {t(label)}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function SongMetaDisplaySettings() {
  const { t } = useI18n();
  const { placement, headerCentered, setPlacement, setHeaderCentered } = useSongMetaDisplayPreference();
  const PLACEMENT_OPTIONS = [
    { value: "content", label: "No conteúdo da música" },
    { value: "header", label: "No topo, ao lado do número" },
  ];

  return (
    <section className="rounded-2xl border border-line bg-paper/60 p-4">
      <div className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-ink">{t("Título e créditos da música")}</h2>
          <p className="mt-0.5 text-xs text-ink-soft">
            {t("Define onde aparecem o nome da música e o resumo com autor da letra e ano.")}
          </p>
        </div>
        <div
          className="grid grid-cols-1 gap-1 rounded-xl border border-line bg-card p-0.5 sm:grid-cols-2"
          role="group"
          aria-label={t("Título e créditos da música")}
        >
          {PLACEMENT_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={placement === value}
              onClick={() => setPlacement(value)}
              className={`min-h-9 rounded-lg px-2 py-1.5 text-xs font-medium leading-snug focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                placement === value
                  ? "bg-paper text-ink shadow-sm"
                  : "text-ink-soft hover:text-ink"
              }`}
            >
              {t(label)}
            </button>
          ))}
        </div>
      </div>
      {placement === "header" ? (
        <div className="mt-4 border-t border-line/80 pt-4">
          <SwitchRow
            label={t("Centralizar no topo")}
            description={t("Alinha título e resumo ao centro da faixa superior, ao lado do número.")}
            checked={headerCentered}
            onChange={setHeaderCentered}
          />
        </div>
      ) : null}
    </section>
  );
}

function ChronologySettings() {
  const { t } = useI18n();
  const [showChronological, setShowChronological] = useState(readShowChronological);
  const showAdminUi = useShowsAdminUi();
  const { mode: chronoMenuVisibility } = useChronologyMenuVisibility();

  if (!showChronologyUserSettings({ adminBypass: showAdminUi, mode: chronoMenuVisibility })) {
    return null;
  }

  return (
    <section className="mt-3 rounded-2xl border border-line bg-paper/60 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-ink">{t("Cronologia")}</h2>
          <p className="mt-0.5 text-xs text-ink-soft">
            {t("Repetir refrão depois de cada estrofe")}
          </p>
        </div>
        <ChronologyToggle
          value={showChronological}
          onChange={(next) => {
            setShowChronological(next);
            writeShowChronological(next);
          }}
        />
      </div>
    </section>
  );
}

function SwitchRow({ label, description, tooltip, checked, onChange, disabled = false, upcoming = false }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-medium text-ink">{label}</p>
          {tooltip ? (
            <button
              type="button"
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-paper hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
              aria-label={tooltip}
              title={tooltip}
            >
              <InfoHintIcon />
            </button>
          ) : null}
        </div>
        <p className="mt-0.5 text-xs text-ink-soft">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={upcoming ? `${label} — em breve` : label}
        disabled={disabled}
        onClick={disabled ? undefined : () => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-line transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? "bg-pine" : "bg-card"
        }`}
      >
        <span className={`inline-block h-5 w-5 rounded-full shadow transition-transform ${checked ? "translate-x-[1.5rem] bg-white" : "translate-x-1 bg-ink-soft"}`} />
      </button>
    </div>
  );
}

function InfoHintIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 10v5M12 7h.01" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />
    </svg>
  );
}

function GeneralSectionIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

function ThemeSectionIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2" />
    </svg>
  );
}

function AccessibilitySectionIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="4.5" r="2" />
      <path d="M7 8.5h10M12 6.5v12M9.5 21.5 12 18.5l2.5 3" />
    </svg>
  );
}

function AdminSettingsGroup({ children }) {
  return <div className="space-y-5 border-t border-line/80 pt-5">{children}</div>;
}
