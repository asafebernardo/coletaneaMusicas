import { useI18n } from "@/lib/i18n.js";
import { usePersonalRepertoireAppearanceScope } from "@/lib/appearanceScope.js";
import {
  PAPER_TONES,
  UI_DENSITIES,
  setPaperTone,
  setProjectionPreset,
  setTheme,
  setUiDensity,
  usePaperTone,
  useProjectionPreset,
  useTheme,
  useUiDensity,
} from "@/lib/theme.js";

export default function RepertoireAppearanceSettings() {
  const { t } = useI18n();
  const personalScope = usePersonalRepertoireAppearanceScope();
  const theme = useTheme();
  const paperTone = usePaperTone();
  const uiDensity = useUiDensity();
  const projectionPreset = useProjectionPreset();

  if (!personalScope) {
    return (
      <section className="rounded-2xl border border-line bg-paper/60 p-4">
        <h2 className="text-sm font-semibold text-ink">{t("Aparência da comunidade")}</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          {t("Nesta comunidade, tons de fundo, densidade e preset de projeção seguem as regras da comunidade. No seu repertório (coletânea principal), você personaliza em Temas.")}
        </p>
      </section>
    );
  }

  return (
    <>
      <section className="rounded-2xl border border-line bg-paper/60 p-4">
        <h2 className="text-sm font-semibold text-ink">{t("Tema do repertório")}</h2>
        <p className="mt-0.5 text-xs text-ink-soft">{t("Válido na coletânea principal. Comunidades usam a aparência da comunidade.")}</p>
        <div className="mt-3 inline-flex h-9 flex-wrap items-center gap-1 rounded-full border border-line bg-card p-0.5" role="group" aria-label={t("Tema do aplicativo")}>
          {[
            { value: "light", label: t("Claro") },
            { value: "dark", label: t("Escuro") },
            { value: "system", label: t("Seguir o sistema") },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={theme === option.value}
              onClick={() => setTheme(option.value)}
              className={`inline-flex h-8 items-center rounded-full px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                theme === option.value ? "bg-pine text-white shadow-sm" : "text-ink-soft hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-paper/60 p-4">
        <label htmlFor="paper-tone" className="text-sm font-semibold text-ink">
          {t("Tom de fundo")}
        </label>
        <p className="mt-0.5 text-xs text-ink-soft">{t("Papel creme, branco puro ou preto OLED no repertório pessoal.")}</p>
        <select
          id="paper-tone"
          value={paperTone}
          onChange={(event) => setPaperTone(event.target.value)}
          className="mt-3 h-10 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-pine"
        >
          <option value={PAPER_TONES.default}>{t("Padrão do tema")}</option>
          <option value={PAPER_TONES.cream}>{t("Papel creme")}</option>
          <option value={PAPER_TONES.white}>{t("Branco puro")}</option>
          <option value={PAPER_TONES.oled}>{t("Preto OLED")}</option>
        </select>
      </section>

      <section className="rounded-2xl border border-line bg-paper/60 p-4">
        <p className="text-sm font-semibold text-ink">{t("Densidade da interface")}</p>
        <p className="mt-0.5 text-xs text-ink-soft">{t("Compacta reduz espaços e tamanhos dos itens de menu.")}</p>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={t("Densidade da interface")}>
          {[
            { value: UI_DENSITIES.comfortable, label: t("Confortável") },
            { value: UI_DENSITIES.compact, label: t("Compacta") },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={uiDensity === option.value}
              onClick={() => setUiDensity(option.value)}
              className={`min-h-10 rounded-full border border-line px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                uiDensity === option.value ? "bg-pine text-white" : "bg-card text-ink hover:bg-paper"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-paper/60 p-4">
        <SwitchRow
          label={t("Preset Projeção")}
          description={t("Fundo escuro e alto contraste para ensaio ou uso em telão no repertório pessoal.")}
          checked={projectionPreset}
          onChange={setProjectionPreset}
        />
      </section>
    </>
  );
}

function SwitchRow({ label, description, checked, onChange }) {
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
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-line transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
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