import { useState } from "react";
import PageHeader from "@/components/PageHeader.jsx";
import { useI18n } from "@/lib/i18n.js";

const CHAT_MODES = ["Cifra Club", "LetraMus", "Personalizado"];
const CHAT_CATEGORIES = ["letras", "cifras"];

function modeId(mode) {
  return mode.toLowerCase().replaceAll(" ", "-");
}

export default function ChatAiPage({ backTo = "/more" }) {
  const { t } = useI18n();
  const [activeMode, setActiveMode] = useState(CHAT_MODES[0]);
  const [categoriesByMode, setCategoriesByMode] = useState(() => Object.fromEntries(CHAT_MODES.map((mode) => [mode, "letras"])));
  const activeCategory = categoriesByMode[activeMode];
  const categoryLabel = activeCategory === "cifras" ? "Cifras" : "Letras";
  const modeLabel = activeMode.replaceAll(" ", "");

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col">
      <PageHeader title="Chat IA" subtitle="Assistente musical do Cantavi" backTo={backTo} backLabel="Voltar para Mais+" />
      <div className="flex shrink-0 items-end gap-1 overflow-x-auto border-b border-line bg-card px-3 pt-2" role="tablist" aria-label={t("Modos do Chat IA")}>
        {CHAT_MODES.map((mode) => (
          <button
            key={mode}
            type="button"
            role="tab"
            id={`chat-ai-tab-${modeId(mode)}`}
            aria-selected={activeMode === mode}
            aria-controls="chat-ai-panel"
            onClick={() => setActiveMode(mode)}
            className={`h-9 shrink-0 rounded-t-lg px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${activeMode === mode ? "relative z-10 -mb-px border-x border-t border-line bg-paper text-ink" : "text-ink-soft hover:bg-paper/70 hover:text-ink"}`}
          >
            {mode}
          </button>
        ))}
      </div>
      <section id="chat-ai-panel" role="tabpanel" aria-labelledby={`chat-ai-tab-${modeId(activeMode)}`} className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 gap-2 border-b border-line bg-paper px-4 py-3" role="tablist" aria-label={t("Categorias do modo {mode}", { mode: activeMode })}>
          {CHAT_CATEGORIES.map((category) => {
            const label = category === "cifras" ? "Cifras" : "Letras";
            const categoryId = `${modeId(activeMode)}-${category}`;
            const selected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                id={`chat-ai-category-${categoryId}`}
                aria-selected={selected}
                aria-controls="chat-ai-category-panel"
                onClick={() => setCategoriesByMode((current) => ({ ...current, [activeMode]: category }))}
                className={`min-h-9 rounded-full px-4 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${selected ? "bg-pine text-white" : "border border-line bg-card text-ink-soft hover:text-ink"}`}
              >
                {modeLabel} para {label}
              </button>
            );
          })}
        </div>
        <div id="chat-ai-category-panel" role="tabpanel" aria-labelledby={`chat-ai-category-${modeId(activeMode)}-${activeCategory}`} className="flex min-h-0 flex-1 items-center justify-center p-6 text-center">
          <div>
            <h2 className="text-base font-semibold text-ink">{modeLabel} para {categoryLabel}</h2>
            <p className="mt-2 max-w-sm text-sm text-ink-soft">{t("A opcao {mode} para {category} do Chat IA sera apresentada aqui.", { mode: modeLabel, category: categoryLabel.toLowerCase() })}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
