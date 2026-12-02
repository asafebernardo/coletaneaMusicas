import { useState } from "react";
import { Link } from "react-router-dom";
import InstallAppSettings from "@/components/InstallAppSettings.jsx";
import {
  disableNotifications,
  enableNotifications,
  useNotificationState,
} from "@/lib/notifications.js";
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

export default function SettingsPage() {
  const theme = useTheme();
  const accent = useAccent();
  const monochrome = useMonochrome();
  const notifications = useNotificationState();
  const highContrast = useHighContrast();
  const readingMode = useReadingMode();

  return (
    <>
      <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-pine-dark bg-pine px-4 text-white shadow-sm landscape-mobile:h-11">
        <Link
          to="/mais"
          aria-label="Voltar para Mais+"
          className="inline-flex h-10 w-10 -ml-2 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8"
        >
          <span aria-hidden className="text-xl leading-none">
            ‹
          </span>
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-lg font-semibold leading-tight text-white landscape-mobile:text-base">
          Configurações
        </h1>
      </header>

      <div className="space-y-3 p-4">
        {/* Cor de destaque */}
        <section className="rounded-2xl border border-line bg-paper/60 p-4">
          <div className="space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-ink">Cor de destaque</h2>
              <p className="mt-0.5 text-xs text-ink-soft">
                Personalize a cor principal dos botões, ícones e cifras do aplicativo
              </p>
            </div>
            <div
              role="radiogroup"
              aria-label="Cor de destaque"
              className="flex flex-wrap items-center gap-3"
            >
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
                      selected
                        ? "scale-110 ring-2 ring-ink ring-offset-2 ring-offset-card"
                        : " opacity-85 hover:scale-105 hover:opacity-100"
                    }`}
                  >
                    {selected ? (
                      <svg
                        viewBox="0 0 20 20"
                        aria-hidden
                        className="h-4 w-4 text-white"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m4.5 10.5 3.5 3.5 7.5-7.5" />
                      </svg>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Alterar tema */}
        <section className="rounded-2xl border border-line bg-paper/60 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-ink">Tema</h2>
              <p className="mt-0.5 text-xs text-ink-soft">
                Escolha entre a aparência clara ou escura
              </p>
            </div>
            <div
              className="inline-flex h-9 shrink-0 items-center rounded-full border border-line bg-card p-0.5"
              role="group"
              aria-label="Tema do aplicativo"
            >
              <button
                type="button"
                aria-pressed={theme === "light"}
                onClick={() => setTheme("light")}
                className={`inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                  theme === "light"
                    ? "bg-pine text-white shadow-sm"
                    : "text-ink-soft hover:text-ink"
                }`}
              >
                <SunIcon />
                Claro
              </button>
              <button
                type="button"
                aria-pressed={theme === "dark"}
                onClick={() => setTheme("dark")}
                className={`inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                  theme === "dark"
                    ? "bg-pine text-white shadow-sm"
                    : "text-ink-soft hover:text-ink"
                }`}
              >
                <MoonIcon />
                Escuro
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-paper/60 p-4">
          <h2 className="text-sm font-semibold text-ink">Acessibilidade</h2>
          <div className="mt-3 space-y-3">
            <SwitchRow
              label="Alto contraste"
              description="Texto e bordas mais fortes para facilitar a leitura"
              checked={highContrast}
              onChange={setHighContrast}
            />
            <SwitchRow
              label="Modo de leitura"
              description="Tom âmbar que reduz a luz azul da tela"
              checked={readingMode}
              onChange={setReadingMode}
            />
            <SwitchRow
              label="Modo monocromático"
              description="Exibe todo o aplicativo em tons de cinza"
              checked={monochrome}
              onChange={setMonochrome}
            />
          </div>
        </section>

        {notifications.supported ? (
          <section className="rounded-2xl border border-line bg-paper/60 p-4">
            <SwitchRow
              label="Notificações"
              description={
                notifications.permission === "denied"
                  ? "Bloqueadas no navegador. Libere nas configurações do site para ativar."
                  : "Avisa o download das prévias e as atualizações do aplicativo"
              }
              checked={notifications.enabled}
              disabled={notifications.permission === "denied"}
              onChange={(next) => (next ? enableNotifications() : disableNotifications())}
            />
          </section>
        ) : null}

        <InstallAppSettings />
      </div>
    </>
  );
}

function SwitchRow({ label, description, checked, onChange, disabled = false }) {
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
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-line transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? "bg-pine" : "bg-card"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full shadow transition-transform ${
            checked ? "translate-x-[1.5rem] bg-white" : "translate-x-1 bg-ink-soft"
          }`}
        />
      </button>
    </div>
  );
}

function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />
    </svg>
  );
}
