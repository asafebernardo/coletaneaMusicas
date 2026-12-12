import AdminConfigBadge from "@/components/AdminConfigBadge.jsx";
import { useI18n } from "@/lib/i18n.js";
import {
  MENU_VISIBILITY_OPTIONS,
  useChordsMenuVisibility,
  useChronologyMenuVisibility,
  useVoicesMenuVisibility,
} from "@/lib/songMenuVisibility.js";

export default function SongMenuVisibilityAdminSettings() {
  const { t } = useI18n();
  const chrono = useChronologyMenuVisibility();
  const voices = useVoicesMenuVisibility();
  const chords = useChordsMenuVisibility();

  return (
  <>
      <SongMenuVisibilitySection
        title={t("Cronologia no menu da letra")}
        description={t("Controle se usuários finais podem alterar a cronologia pelo menu ⋮ na música.")}
        mode={chrono.mode}
        onChange={chrono.setMode}
      />
      <SongMenuVisibilitySection
        title={t("Vozes no menu da letra")}
        description={t("Controle se usuários finais veem a opção Vozes no painel Opções da música.")}
        mode={voices.mode}
        onChange={voices.setMode}
      />
      <SongMenuVisibilitySection
        title={t("Cifras no menu da letra")}
        description={t("Controle se usuários finais veem a opção Cifras no painel Opções da música.")}
        mode={chords.mode}
        onChange={chords.setMode}
      />
    </>
  );
}

function SongMenuVisibilitySection({ title, description, mode, onChange }) {
  const { t } = useI18n();
  return (
    <section className="mt-3 rounded-2xl border border-line bg-paper/60 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        <AdminConfigBadge />
      </div>
      <p className="mt-0.5 text-xs text-ink-soft">{description}</p>
      <fieldset className="mt-3 space-y-2">
        <legend className="sr-only">{title}</legend>
        {MENU_VISIBILITY_OPTIONS.map((option) => (
          <label
            key={option.value}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 ${
              mode === option.value ? "border-pine bg-pine/5" : "border-line bg-card"
            }`}
          >
            <input
              type="radio"
              name={title}
              className="mt-0.5"
              checked={mode === option.value}
              onChange={() => onChange(option.value)}
            />
            <span className="min-w-0">
              <span className="block text-sm font-medium text-ink">{t(option.label)}</span>
              <span className="mt-0.5 block text-xs text-ink-soft">{t(option.description)}</span>
            </span>
          </label>
        ))}
      </fieldset>
    </section>
  );
}