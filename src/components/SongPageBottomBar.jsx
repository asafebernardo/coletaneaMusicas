import SongPageOptionsMenu from "@/components/SongPageOptionsMenu.jsx";
import { useI18n } from "@/lib/i18n.js";
import { getAccentHex, useAccent, useResolvedTheme } from "@/lib/theme.js";

const MODE_LABELS = {
  letra: "Letra",
  vozes: "Vozes",
  cifras: "Cifras",
  projetor: "Projetor",
};

const barItem =
  "flex h-14 w-full flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine landscape-mobile:h-10 landscape-mobile:flex-row landscape-mobile:gap-1.5";
const barOn = "text-pine";
const barOff = "text-ink-soft hover:text-ink";

export default function SongPageBottomBar({
  activeMode,
  optionsMenuOpen,
  onOptionsMenuToggle,
  onOptionsMenuClose,
  optionsMenuProps,
  toolbarRef,
}) {
  const { t } = useI18n();
  const theme = useResolvedTheme();
  const accent = useAccent();
  const activeColor = getAccentHex(theme, accent);
  const modeLabel = t(MODE_LABELS[activeMode] || MODE_LABELS.letra);

  return (
    <nav
      ref={toolbarRef}
      aria-label={t("Barra da música")}
      data-accent={accent}
      className="relative z-20 shrink-0 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]"
    >
      {optionsMenuOpen ? (
        <SongPageOptionsMenu
          className="menu-pop absolute bottom-full left-0 right-0 z-30 max-h-[min(75vh,32rem)] overflow-y-auto border-y border-line bg-card px-4 py-3 text-ink shadow-[0_-10px_28px_rgba(0,0,0,0.12)]"
          {...optionsMenuProps}
          onClose={onOptionsMenuClose}
        />
      ) : null}
      <div className="grid grid-cols-2 divide-x divide-line">
        <div
          className={`${barItem} ${barOn}`}
          style={{ color: activeColor }}
          role="status"
          aria-live="polite"
          aria-label={modeLabel}
        >
          <SongViewModeIcon mode={activeMode} />
          <span className="max-w-full truncate px-1">{modeLabel}</span>
        </div>
        <button
          type="button"
          className={`${barItem} ${optionsMenuOpen ? barOn : barOff}`}
          style={optionsMenuOpen ? { color: activeColor } : undefined}
          aria-label={t("Opções da música")}
          aria-expanded={optionsMenuOpen}
          aria-haspopup="menu"
          onClick={onOptionsMenuToggle}
        >
          <SettingsIcon />
          {t("Opções")}
        </button>
      </div>
    </nav>
  );
}

function SongViewModeIcon({ mode }) {
  if (mode === "vozes") return <VoicesIcon />;
  if (mode === "cifras") return <ChordsIcon />;
  if (mode === "projetor") return <ProjectorIcon />;
  return <LyricsIcon />;
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

function LyricsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 6h10M7 12h10M7 18h6" />
    </svg>
  );
}

function VoicesIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="8" r="2.2" />
      <circle cx="16" cy="9" r="1.8" />
      <path d="M4.5 18.2v-.3c0-2.2 1.8-3.7 4.5-3.7s4.5 1.5 4.5 3.7v.3" />
      <path d="M14 14.4c1.5-.5 3.2.2 3.8 1.5.4.9.5 1.6.5 2.3v.3" />
    </svg>
  );
}

function ChordsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 18V6l6-2v14" />
      <path d="M14 16v-6l6 2v6" />
    </svg>
  );
}

function ProjectorIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="11" rx="1.5" />
      <path d="M12 15v3.5" />
      <path d="M8 18.5h8" />
    </svg>
  );
}