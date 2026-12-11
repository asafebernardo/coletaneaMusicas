import { useEffect, useMemo, useRef, useState } from "react";
import InstallAppSettings from "@/components/InstallAppSettings.jsx";
import { useI18n } from "@/lib/i18n.js";
import PageHeader from "@/components/PageHeader.jsx";
import VisualThemeSettings from "@/components/VisualThemeSettings.jsx";
import { useCreditsPreference } from "@/lib/creditsPreference.js";
import { MENU_SIZES, setMenuSize, useMenuSize } from "@/lib/menuSize.js";
import { useExperimentalHome } from "@/lib/experimentalHome.js";
import { useVersionsPreference } from "@/lib/versionsPreference.js";
import { reloadSongCatalog } from "@/api/songs.js";
import {
  COMMUNITY_EVENT,
  communityMarkSrc,
  getActiveCommunity,
  readCommunityLogo,
  writeCommunityLogo,
} from "@/lib/communities.js";
import {
  COMMUNITY_VERSION_EVENT,
  readCommunityRelease,
  setCommunityAudioDownloads,
} from "@/lib/communityVersions.js";
import { clearOfflineAudio, syncOfflineAudio } from "@/lib/pwa.js";
import {
  readDefaultSongView,
  readShowChronological,
  writeDefaultSongView,
  writeShowChronological,
} from "@/lib/songs.js";
import {
  ACCENT_OPTIONS,
  setAccent,
  setHighContrast,
  setMonochrome,
  setReadingMode,
  setTheme,
  useAccent,
  useHighContrast,
  useMonochrome,
  useReadingMode,
  useTheme,
} from "@/lib/theme.js";

function SettingsHeader({ title, subtitle, backTo, backLabel }) {
  return <PageHeader title={title} subtitle={subtitle} backTo={backTo} backLabel={backLabel} />;
}

export default function SettingsPage() {
  return (
    <>
      <SettingsHeader title="Configurações" subtitle="Aparência, cores e acessibilidade" backTo="/more" backLabel="Voltar para Mais+" />
      <div className="space-y-5 px-4 py-4">
        <AppearanceSettings />
        <AccessibilitySettings />
      </div>
    </>
  );
}

export function AdminGeneralPage() {
  const { visible: experimentalHome, setVisible: setExperimentalHome, error: experimentalError } = useExperimentalHome();
  const [defaultSongView, setDefaultSongView] = useState(readDefaultSongView);
  const [showChronological, setShowChronological] = useState(readShowChronological);
  const { visible, setVisible, error } = useVersionsPreference();
  const { visible: showCredits, setVisible: setShowCredits, error: creditsError } = useCreditsPreference();

  return (
    <>
      <SettingsHeader title="Geral" subtitle="Instalação, créditos, menu Versões e configurações do ADM" backTo="/admin" backLabel="Voltar para Admin" />
      <div className="space-y-5 px-4 py-4">
        <CommunityLogoSettings />
        <CommunityAudioSettings />
        <GeneralSettings />
        <HomeExperimentalSettings />
        <SongViewSettings defaultSongView={defaultSongView} setDefaultSongView={setDefaultSongView} />
        <ChronologySettings />
      </div>
    </>
  );
}

function CommunityLogoSettings() {
  const { t } = useI18n();
  const inputRef = useRef(null);
  const [tick, setTick] = useState(0);
  const [error, setError] = useState("");
  const active = useMemo(() => getActiveCommunity(), [tick]);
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
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError(t("Selecione uma imagem JPG, PNG ou WebP."));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError(t("A imagem deve ter no máximo 8 MB."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError(t("Não foi possível ler a imagem selecionada."));
        return;
      }
      const image = new Image();
      image.onload = () => {
        const side = Math.min(image.naturalWidth, image.naturalHeight);
        if (!side) {
          setError(t("A imagem selecionada é inválida."));
          return;
        }
        const canvas = document.createElement("canvas");
        canvas.width = 256;
        canvas.height = 256;
        const context = canvas.getContext("2d");
        if (!context) {
          setError(t("Não foi possível preparar a logo."));
          return;
        }
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(
          image,
          (image.naturalWidth - side) / 2,
          (image.naturalHeight - side) / 2,
          side,
          side,
          0,
          0,
          canvas.width,
          canvas.height,
        );
        try {
          writeCommunityLogo(active.id, canvas.toDataURL("image/jpeg", 0.86));
        } catch {
          setError(t("Não foi possível salvar a logo desta comunidade."));
        }
      };
      image.onerror = () => setError(t("Não foi possível abrir a imagem selecionada."));
      image.src = reader.result;
    };
    reader.onerror = () => setError(t("Não foi possível ler a imagem selecionada."));
    reader.readAsDataURL(file);
  };

  const removeLogo = () => {
    setError("");
    try {
      writeCommunityLogo(active.id, "");
    } catch {
      setError(t("Não foi possível remover a logo desta comunidade."));
    }
  };

  return (
    <section className="rounded-2xl border border-line bg-paper/60 p-4">
      <h2 className="text-sm font-semibold text-ink">{t("Logo da comunidade")}</h2>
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

function CommunityAudioSettings() {
  const { t } = useI18n();
  const [tick, setTick] = useState(0);
  const active = useMemo(() => getActiveCommunity(), [tick]);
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
    reloadSongCatalog();
    if (enabled) syncOfflineAudio();
    else clearOfflineAudio();
  };

  return (
    <section className="rounded-2xl border border-line bg-paper/60 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-ink">{t("Prévias de áudio nas versões")}</h2>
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
      <InstallAppSettings />
      <section className="border-t border-line/80 pt-5">
        <SwitchRow label={t("Exibir autor, banda e ano")} description={t("Mostra autor e ano na lista e na música, e a banda em Playlists.")} checked={showCredits} onChange={setShowCredits} />
        {creditsError ? <p role="alert" className="mt-3 text-sm text-danger">{t(creditsError)}</p> : null}
      </section>
      <section className="border-t border-line/80 pt-5">
        <SwitchRow label={t("Exibir menu Versões")} description={t("Mostra o histórico de atualizações em Mais+.")} checked={visible} onChange={setVisible} />
        {error ? <p role="alert" className="mt-3 text-sm text-danger">{t(error)}</p> : null}
      </section>
    </>
  );
}

function AppearanceSettings() {
  const { t, preference, setLanguagePreference } = useI18n();
  const theme = useTheme();
  const accent = useAccent();
  return (
    <>
      <section className="border-b border-line/80 pb-5">
        <h2 className="text-sm font-semibold text-ink">{t("Idioma")}</h2>
        <p className="mt-0.5 text-xs text-ink-soft">{t("O aplicativo usa o idioma do aparelho até você escolher outro.")}</p>
        <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label={t("Idioma")}>
          {[
            { value: "device", label: t("Do dispositivo") },
            { value: "pt", label: "Português" },
            { value: "en", label: "English" },
            { value: "es", label: "Español" },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={preference === option.value}
              onClick={() => setLanguagePreference(option.value)}
              className={`h-10 rounded-xl border px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                preference === option.value ? "border-pine bg-pine text-white" : "border-line bg-card text-ink hover:bg-paper"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>
      <section className="border-b border-line/80 pb-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-ink">{t("Tema")}</h2>
            <p className="mt-0.5 text-xs text-ink-soft">{t("Escolha entre a aparência clara ou escura")}</p>
          </div>
          <div className="inline-flex h-9 shrink-0 items-center rounded-full border border-line bg-card p-0.5" role="group" aria-label={t("Tema do aplicativo")}>
            {[
              { value: "light", label: "Claro", icon: SunIcon },
              { value: "dark", label: "Escuro", icon: MoonIcon },
            ].map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                aria-pressed={theme === value}
                onClick={() => setTheme(value)}
                className={`inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                  theme === value ? "bg-pine text-white shadow-sm" : "text-ink-soft hover:text-ink"
                }`}
              >
                <Icon /> {t(label)}
              </button>
            ))}
          </div>
        </div>
      </section>
      <section>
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
  const { size, error } = useMenuSize();
  return (
    <section className="space-y-5 border-t border-line/80 pt-5">
      <h2 className="text-sm font-semibold text-ink">{t("Acessibilidade")}</h2>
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
      <SwitchRow label={t("Alto contraste")} description={t("Texto e bordas mais fortes para facilitar a leitura")} checked={highContrast} onChange={setHighContrast} />
      <SwitchRow label={t("Modo de leitura")} description={t("Tom âmbar que reduz a luz azul da tela")} checked={readingMode} onChange={setReadingMode} />
      <SwitchRow label={t("Modo monocromático")} description={t("Exibe todo o aplicativo em tons de cinza")} checked={monochrome} onChange={setMonochrome} />
    </section>
  );
}

function HomeExperimentalSettings() {
  const { t } = useI18n();
  const { visible: experimentalHome, setVisible: setExperimentalHome, error: experimentalError } = useExperimentalHome();
  return (
    <section className="mb-3 rounded-2xl border border-line bg-paper/60 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-ink">{t("Home experimental")}</h2>
          <p className="mt-0.5 text-xs text-ink-soft">
            {t("Substitui a lista inicial por atalhos. Disponível apenas na administração local.")}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-label={t("Home experimental")}
          aria-checked={experimentalHome}
          onClick={() => setExperimentalHome(!experimentalHome)}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-line transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${experimentalHome ? "bg-pine" : "bg-card"}`}
        >
          <span className={`inline-block h-5 w-5 rounded-full shadow transition-transform ${experimentalHome ? "translate-x-[1.5rem] bg-white" : "translate-x-1 bg-ink-soft"}`} />
        </button>
      </div>
      {experimentalError ? <p role="alert" className="mt-3 text-sm text-danger">{t(experimentalError)}</p> : null}
    </section>
  );
}

function SongViewSettings({ defaultSongView, setDefaultSongView }) {
  const { t } = useI18n();
  const SONG_VIEWS = [
    { value: "letra", label: "Letra" },
    { value: "vozes", label: "Vozes" },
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
          className="grid grid-cols-3 rounded-xl border border-line bg-card p-0.5"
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

function ChronologySettings() {
  const { t } = useI18n();
  const [showChronological, setShowChronological] = useState(readShowChronological);

  return (
    <section className="mt-3 rounded-2xl border border-line bg-paper/60 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-ink">{t("Cronologia")}</h2>
          <p className="mt-0.5 text-xs text-ink-soft">
            {t("Repetir refrão depois de cada estrofe")}
          </p>
        </div>
        <div
          className="inline-flex h-9 shrink-0 items-center rounded-full border border-line bg-card p-0.5"
          role="group"
          aria-label={t("Ordem cronológica")}
        >
          <button
            type="button"
            aria-pressed={showChronological}
            onClick={() => {
              setShowChronological(true);
              writeShowChronological(true);
            }}
            className={`inline-flex h-8 items-center rounded-full px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
              showChronological
                ? "bg-pine text-white shadow-sm"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            {t("Ativada")}
          </button>
          <button
            type="button"
            aria-pressed={!showChronological}
            onClick={() => {
              setShowChronological(false);
              writeShowChronological(false);
            }}
            className={`inline-flex h-8 items-center rounded-full px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
              !showChronological
                ? "bg-pine text-white shadow-sm"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            {t("Desativada")}
          </button>
        </div>
      </div>
    </section>
  );
}

function SwitchRow({ label, description, checked, onChange, disabled = false, upcoming = false }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink">{label}</p>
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
