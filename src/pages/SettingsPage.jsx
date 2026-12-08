import InstallAppSettings from "@/components/InstallAppSettings.jsx";
import PageHeader from "@/components/PageHeader.jsx";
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

function SettingsHeader({ title, subtitle, backTo, backLabel }) {
  return <PageHeader title={title} subtitle={subtitle} backTo={backTo} backLabel={backLabel} />;
}

export default function SettingsPage() {
  return (
    <>
      <SettingsHeader title="Configurações" subtitle="Aparência, cores e acessibilidade" backTo="/mais" backLabel="Voltar para Mais+" />
      <div className="space-y-5 px-4 py-4">
        <AppearanceSettings />
        <AccessibilitySettings />
      </div>
    </>
  );
}

export function AdminGeneralPage() {
  return (
    <>
      <SettingsHeader title="Geral" subtitle="Instalação, créditos e menu Versões" backTo="/admin" backLabel="Voltar para Admin" />
      <div className="space-y-5 px-4 py-4">
        <GeneralSettings />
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
