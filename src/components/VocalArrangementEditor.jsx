import FieldHint from "@/components/FieldHint.jsx";
import LyricEditor from "@/components/LyricEditor.jsx";
import { hasMarkedVoices } from "@/lib/voices.js";

export default function VocalArrangementEditor({
  verseText,
  verseMarks,
  refrainText,
  refrainMarks,
  somenteVozes = false,
  onChange,
  onSomenteVozesChange,
  readOnly = false,
}) {
  const hasVoicesContent =
    Boolean(String(verseText ?? "").trim()) ||
    Boolean(String(refrainText ?? "").trim()) ||
    hasMarkedVoices(verseMarks) ||
    hasMarkedVoices(refrainMarks);

  const emit = (next) => {
    onChange?.({
      verseText,
      verseMarks,
      refrainText,
      refrainMarks,
      ...next,
    });
  };

  return (
    <div className="space-y-3" role="region" aria-label="Divisão de vozes">
      {hasVoicesContent ? (
        <div className="flex w-fit items-center gap-1 rounded-xl border border-line px-3 py-3">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              className="h-4 w-4 accent-pine"
              checked={Boolean(somenteVozes)}
              disabled={readOnly}
              onChange={(event) => onSomenteVozesChange?.(event.target.checked)}
            />
            <span className="text-sm font-medium">Somente vozes</span>
          </label>
          <FieldHint text="Habilita apenas o modo Vozes nesta música e bloqueia o botão Letra na leitura." />
        </div>
      ) : null}

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-1.5">
          <p className="text-xs font-medium text-ink-soft">Letra</p>
          <LyricEditor
            label="Letra"
            text={verseText}
            marks={verseMarks}
            placeholder={"Escreva a letra aqui\ne selecione os trechos de cada voz"}
            minClass="min-h-48"
            showVoiceTools
            readOnly={readOnly}
            onChange={({ text, marks }) => emit({ verseText: text, verseMarks: marks })}
          />
        </div>
        <div className="min-w-0 space-y-1.5">
          <p className="text-xs font-medium text-ink-soft">Refrão</p>
          <LyricEditor
            label="Refrão"
            text={refrainText}
            marks={refrainMarks}
            placeholder={"Escreva o refrão aqui\ne selecione os trechos de cada voz"}
            minClass="min-h-48"
            showVoiceTools
            italic
            readOnly={readOnly}
            onChange={({ text, marks }) => emit({ refrainText: text, refrainMarks: marks })}
          />
        </div>
      </div>
    </div>
  );
}
