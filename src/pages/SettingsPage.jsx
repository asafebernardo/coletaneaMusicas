import { Link, Navigate, useParams } from "react-router-dom";
import InstallAppSettings from "@/components/InstallAppSettings.jsx";
import { ADMIN_PLACEHOLDER_FEATURES, BETA_FEATURES, useBetaFeatures } from "@/lib/betaFeatures.js";
import { useCreditsPreference } from "@/lib/creditsPreference.js";
import { MENU_SIZES, setMenuSize, useMenuSize } from "@/lib/menuSize.js";
import { useVersionsPreference } from "@/lib/versionsPreference.js";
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

const SECTIONS = [
  { id: "geral", label: "Geral", description: "Instalação, créditos e menu Versões", color: "text-violet-500" },
  { id: "temas", label: "Temas", description: "Aparência, cores e acessibilidade", color: "text-voice-women" },
  { id: "beta", label: "Funcionalidades Beta", description: "Ative e escolha funcionalidades em teste", color: "text-amber-400" },
];

const UPCOMING_BETA_FEATURES = [
  "Cifrador",
  "Download",
  ...ADMIN_PLACEHOLDER_FEATURES.map((feature) => feature.label),
];

function SettingsHeader({ title, backTo, backLabel }) {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-pine-dark bg-pine px-4 text-white shadow-sm landscape-mobile:h-11">
      <Link
        to={backTo}
        aria-label={backLabel}
        className="-ml-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8"
      >
        <span aria-hidden className="text-xl leading-none">‹</span>
      </Link>
      <h1 className="min-w-0 flex-1 truncate text-lg font-semibold leading-tight text-white landscape-mobile:text-base">
        {title}
      </h1>
    </header>
  );
}

export default function SettingsPage() {
  return (
    <>
      <SettingsHeader title="Configurações" backTo="/mais" backLabel="Voltar para Mais+" />
      <ul>
        {SECTIONS.map((section) => (
          <li key={section.id} className="border-b border-line/80 last:border-b-0">
            <Link to={`/configuracoes/${section.id}`} className="flex min-h-14 w-full min-w-0 items-stretch gap-3 px-4 py-3 hover:bg-paper">
              <span className={`flex w-[3ch] shrink-0 items-center justify-center self-center ${section.color}`}>
                <SectionIcon id={section.id} />
              </span>
              <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
              <span className="min-w-0 flex-1 self-center">
                <span className="block text-[0.9375rem] font-medium text-ink">{section.label}</span>
                <span className="mt-0.5 block text-xs text-ink-soft">{section.description}</span>
              </span>
              <span aria-hidden className="self-center text-lg text-ink-soft">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function SectionIcon({ id }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {id === "geral" ? (
        <>
          <path d="M4 7h3m4 0h9M4 17h9m4 0h3" />
          <circle cx="9" cy="7" r="2" />
          <circle cx="15" cy="17" r="2" />
        </>
      ) : null}
      {id === "temas" ? (
        <>
          <path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.4-3.4 1.5 1.5 0 0 1 1.1-2.6H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z" />
          <circle cx="7.5" cy="11" r=".8" />
          <circle cx="10" cy="7.5" r=".8" />
          <circle cx="14" cy="7.5" r=".8" />
          <circle cx="17" cy="10" r=".8" />
        </>
      ) : null}
      {id === "beta" ? (
        <>
          <path d="M9 3h6M10 3v6l-5 8.5A2.3 2.3 0 0 0 7 21h10a2.3 2.3 0 0 0 2-3.5L14 9V3M7.5 16h9" />
          <path d="M10 13h.01M14 11.5h.01" />
        </>
      ) : null}
    </svg>
  );
}

export function SettingsDetailPage() {
  const { section } = useParams();
  if (section === "acessibilidade") return <Navigate to="/configuracoes/temas" replace />;
  const selected = SECTIONS.find((item) => item.id === section);
  if (!selected) return <Navigate to="/configuracoes" replace />;
  return (
    <>
      <SettingsHeader title={selected.label} backTo="/configuracoes" backLabel="Voltar para Configurações" />
      <div className="space-y-5 px-4 py-4">
        {section === "geral" ? <GeneralSettings /> : null}
        {section === "temas" ? <><AppearanceSettings /><AccessibilitySettings /></> : null}
        {section === "beta" ? <BetaSettings /> : null}
      </div>
    </>
  );
}

function GeneralSettings() {
  const { visible, setVisible, error } = useVersionsPreference();
  const { visible: showCredits, setVisible: setShowCredits, error: creditsError } = useCreditsPreference();
  return (
    <>
      <InstallAppSettings />
      <section className="border-t border-line/80 pt-5">
        <SwitchRow label="Exibir autor, banda e ano" description="Mostra autor e ano na lista e na música, e a banda em Playlists." checked={showCredits} onChange={setShowCredits} />
        {creditsError ? <p role="alert" className="mt-3 text-sm text-danger">{creditsError}</p> : null}
      </section>
      <section className="border-t border-line/80 pt-5">
        <SwitchRow label="Exibir menu Versões" description="Mostra o histórico de atualizações em Mais+." checked={visible} onChange={setVisible} />
        {error ? <p role="alert" className="mt-3 text-sm text-danger">{error}</p> : null}
      </section>
    </>
  );
}

function AppearanceSettings() {
  const theme = useTheme();
  const accent = useAccent();
  return (
    <>
      <section className="border-b border-line/80 pb-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-ink">Tema</h2>
            <p className="mt-0.5 text-xs text-ink-soft">Escolha entre a aparência clara ou escura</p>
          </div>
          <div className="inline-flex h-9 shrink-0 items-center rounded-full border border-line bg-card p-0.5" role="group" aria-label="Tema do aplicativo">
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
                <Icon /> {label}
              </button>
            ))}
          </div>
        </div>
      </section>
      <section>
        <div className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-ink">Cor de destaque</h2>
            <p className="mt-0.5 text-xs text-ink-soft">Personalize a cor principal dos botões, ícones e cifras do aplicativo</p>
          </div>
          <div role="radiogroup" aria-label="Cor de destaque" className="flex flex-wrap items-center gap-3">
            {ACCENT_OPTIONS.map((option) => {
              const selected = accent === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={option.label}
                  title={option.label}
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
    </>
  );
}

function AccessibilitySettings() {
  const highContrast = useHighContrast();
  const readingMode = useReadingMode();
  const monochrome = useMonochrome();
  const { size, error } = useMenuSize();
  return (
    <section className="space-y-5 border-t border-line/80 pt-5">
      <h2 className="text-sm font-semibold text-ink">Acessibilidade</h2>
      <div>
        <p className="text-sm font-medium text-ink">Tamanho dos menus</p>
        <p className="mt-0.5 text-xs text-ink-soft">Aumenta textos e controles do aplicativo. A letra tem ajuste próprio.</p>
        <div role="group" aria-label="Tamanho dos menus" className="mt-3 flex flex-wrap gap-2">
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
              {option.label}
            </button>
          ))}
        </div>
        {error ? <p role="alert" className="mt-3 text-sm text-danger">{error}</p> : null}
      </div>
      <SwitchRow label="Alto contraste" description="Texto e bordas mais fortes para facilitar a leitura" checked={highContrast} onChange={setHighContrast} />
      <SwitchRow label="Modo de leitura" description="Tom âmbar que reduz a luz azul da tela" checked={readingMode} onChange={setReadingMode} />
      <SwitchRow label="Modo monocromático" description="Exibe todo o aplicativo em tons de cinza" checked={monochrome} onChange={setMonochrome} />
    </section>
  );
}

function BetaSettings() {
  const { visible, features, setVisible, setFeature, error } = useBetaFeatures();
  return (
    <>
      <section className="border-b border-line/80 pb-5">
        <SwitchRow label="Ativar funcionalidades beta" description="Permite escolher funcionalidades em teste. Ao desativar, todas as escolhas são zeradas." checked={visible} onChange={setVisible} />
      </section>
      <section className="space-y-5">
        <h2 className="text-sm font-semibold text-ink">Funcionalidades disponíveis</h2>
        {BETA_FEATURES.map((feature) => (
          <SwitchRow
            key={feature.id}
            label={feature.label}
            description={feature.description}
            checked={visible && features[feature.id]}
            disabled={!visible}
            onChange={(enabled) => setFeature(feature.id, enabled)}
          />
        ))}
      </section>
      <section className="space-y-5 border-t border-line/80 pt-5">
        <h2 className="text-sm font-semibold text-ink">Funcionalidades futuras</h2>
        {UPCOMING_BETA_FEATURES.map((label) => (
          <SwitchRow key={label} label={label} description="Em breve" checked={false} disabled upcoming />
        ))}
      </section>
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
    </>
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
