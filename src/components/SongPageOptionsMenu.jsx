import { useI18n } from "@/lib/i18n.js";

export default function SongPageOptionsMenu({
  className = "",
  song,
  fontSize,
  fontLimits,
  onChangeFont,
  showChronoInMenu,
  showChordsInMenu,
  chronoMenuLocked,
  chordsMenuLocked,
  showChronological,
  onChronologyChange,
  canManage,
  serviceThemes,
  serviceThemeSchedule,
  onServiceThemeAction,
  hasVoices,
  activeVoices,
  lockLyricsToVoices,
  onToggleVoices,
  hasChords,
  chordsView,
  onChordsViewChange,
  projectionStage,
  showProjetorView,
  onOpenProjetor,
  onLeaveProjetor,
}) {
  const { t } = useI18n();
  const voicesDisabled = !hasVoices || lockLyricsToVoices;
  const voicesDescription = lockLyricsToVoices
    ? t("Esta música usa somente vozes.")
    : !hasVoices
      ? t("Esta música não tem divisão por vozes.")
      : t("Mostra a letra com as linhas de cada voz.");
  const chordsDisabled = chordsMenuLocked || !hasChords;
  const chordsDescription = !hasChords
    ? t("Esta música não tem cifra.")
    : t("Mostra as cifras junto com a letra nesta música.");
  const chronoDescription = chronoMenuLocked
    ? t("Esta música não suporta cronologia.")
    : t("Repete o refrão depois de cada estrofe, quando a música permite.");

  return (
    <div role="menu" className={className} aria-label={t("Opções da música")}>
      <SettingRow
        title={t("Vozes")}
        description={voicesDescription}
        control={
          <SettingSwitch
            ariaLabel={!hasVoices ? t("Vozes indisponíveis") : t("Vozes")}
            disabled={voicesDisabled}
            pressed={activeVoices && hasVoices}
            onToggle={onToggleVoices}
          />
        }
      />

      {showChordsInMenu ? (
        <SettingRow
          title={t("Letra e cifra")}
          description={chordsDescription}
          control={
            <LetraCifraSegment
              disabled={chordsDisabled}
              value={chordsView}
              onChange={onChordsViewChange}
            />
          }
        />
      ) : null}

      {projectionStage ? (
        <SettingRow
          title={t("Projetor")}
          description={t("Slides para preparar a apresentação.")}
          control={
            <SettingSwitch
              ariaLabel={t("Projetor")}
              pressed={showProjetorView}
              onToggle={() => (showProjetorView ? onLeaveProjetor() : onOpenProjetor())}
            />
          }
        />
      ) : null}

      <SettingRow
        title={t("Tamanho da letra")}
        description={t("Tamanho do texto só nesta música, neste aparelho.")}
        control={
          <div className="flex items-center gap-0.5">
            <CompactStepButton
              label={t("Diminuir letra")}
              disabled={fontSize <= fontLimits.min}
              onClick={() => onChangeFont(-2)}
            >
              −
            </CompactStepButton>
            <span className="min-w-[1.75rem] text-center text-sm font-semibold tabular-nums text-ink">
              {fontSize}
            </span>
            <CompactStepButton
              label={t("Aumentar letra")}
              disabled={fontSize >= fontLimits.max}
              onClick={() => onChangeFont(2)}
            >
              +
            </CompactStepButton>
          </div>
        }
      />

      {showChronoInMenu ? (
        <SettingRow
          title={t("Cronologia")}
          description={chronoDescription}
          control={
            <SettingSwitch
              ariaLabel={t("Cronologia")}
              disabled={chronoMenuLocked}
              pressed={showChronological}
              onToggle={() => onChronologyChange(!showChronological)}
            />
          }
        />
      ) : null}

      {canManage
        ? serviceThemes.map((theme) => {
            const included = theme.songIds.includes(Number(song.id));
            const action = included ? t("Remover") : t("Adicionar");
            const schedule = serviceThemeSchedule(theme);
            const themeTitle = theme.name || t("Tema do culto");
            return (
              <SettingRow
                key={theme.id}
                title={themeTitle}
                description={schedule}
                control={
                  <button
                    type="button"
                    role="menuitem"
                    className={`inline-flex h-8 shrink-0 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                      included
                        ? "border-line bg-paper text-ink hover:bg-card"
                        : "border-pine bg-pine text-white hover:bg-pine-dark"
                    }`}
                    aria-label={included ? t("Remover do tema") : t("Adicionar ao tema")}
                    onClick={() => onServiceThemeAction(theme, included)}
                  >
                    {action}
                  </button>
                }
              />
            );
          })
        : null}
    </div>
  );
}

/** Texto à esquerda (título e descrição podem quebrar linha); controle compacto à direita. */
function SettingRow({ title, description = "", control }) {
  return (
    <section className="flex items-center justify-between gap-3 border-b border-line/80 px-1 py-3 last:border-b-0">
      <div className="min-w-0 flex-1">
        <h3 className="text-pretty text-sm font-semibold leading-snug text-ink">{title}</h3>
        {description ? (
          <p className="mt-0.5 text-pretty text-[0.6875rem] leading-snug text-ink-soft sm:text-xs sm:leading-snug">
            {description}
          </p>
        ) : null}
      </div>
      <div className="shrink-0 self-center">{control}</div>
    </section>
  );
}

function LetraCifraSegment({ disabled = false, value, onChange }) {
  const { t } = useI18n();
  const options = [
    { id: "letra", label: t("Letra") },
    { id: "cifra", label: t("Cifra") },
  ];

  return (
    <div
      className={`grid w-[8.75rem] shrink-0 grid-cols-2 rounded-lg border border-line bg-card p-0.5 ${
        disabled ? "pointer-events-none opacity-45" : ""
      }`}
      role="group"
      aria-label={t("Letra ou cifra")}
      aria-disabled={disabled || undefined}
    >
      {options.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          role="menuitem"
          aria-pressed={value === id}
          disabled={disabled}
          onClick={() => onChange(id)}
          className={`h-7 rounded-md px-1 text-[0.6875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
            value === id ? "bg-paper text-ink shadow-sm" : "text-ink-soft hover:text-ink"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function SettingSwitch({ ariaLabel, disabled = false, pressed, onToggle }) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={ariaLabel}
      aria-checked={pressed}
      disabled={disabled}
      onClick={disabled ? undefined : onToggle}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-line transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-45 ${pressed ? "bg-pine" : "bg-card"}`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full shadow transition-transform ${pressed ? "translate-x-[1.5rem] bg-white" : "translate-x-1 bg-ink-soft"}`}
      />
    </button>
  );
}

function CompactStepButton({ label, disabled, onClick, children }) {
  return (
    <button
      type="button"
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-paper text-base font-medium leading-none text-ink hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-40"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
