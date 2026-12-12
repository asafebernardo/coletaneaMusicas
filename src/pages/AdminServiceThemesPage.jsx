import { useState } from "react";
import PageHeader from "@/components/PageHeader.jsx";
import { serviceThemeSchedule, useServiceThemes, WEEKDAYS } from "@/lib/serviceThemes.js";

const inputClass = "h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink outline-none ring-pine focus:ring-2";

const emptyForm = {
  id: "",
  weekday: "1",
  start: "19:00",
  end: "21:00",
  blockPlayback: false,
};

export default function AdminServiceThemesPage() {
  const { themes, error, save, remove, clearError } = useServiceThemes();
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const edit = (theme) => {
    clearError();
    setForm({
      id: theme.id,
      weekday: String(theme.weekday),
      start: theme.start,
      end: theme.end,
      blockPlayback: theme.blockPlayback,
    });
  };

  const submit = (event) => {
    event.preventDefault();
    setSaving(true);
    const existing = themes.find((theme) => theme.id === form.id);
    const saved = save({
      id: form.id,
      weekday: Number(form.weekday),
      start: form.start,
      end: form.end,
      songIds: existing?.songIds ?? [],
      blockPlayback: form.blockPlayback,
    });
    setSaving(false);
    if (saved) setForm(emptyForm);
  };

  return (
    <>
      <PageHeader
        title="Cadastro de temas"
        subtitle="Dia e horário do tema restrito"
        backTo="/communities"
        backLabel="Voltar para Comunidades"
      />
      {error ? <p role="alert" className="px-4 py-2 text-sm text-danger">{error}</p> : null}
      <form onSubmit={submit} className="space-y-4 p-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-ink-soft">Dia da semana</span>
          <select
            className={inputClass}
            value={form.weekday}
            onChange={(event) => setForm((current) => ({ ...current, weekday: event.target.value }))}
          >
            {WEEKDAYS.map((day) => (
              <option key={day.id} value={day.id}>{day.label}</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-soft">Início</span>
            <input
              type="time"
              className={inputClass}
              value={form.start}
              onChange={(event) => setForm((current) => ({ ...current, start: event.target.value }))}
              required
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-soft">Fim</span>
            <input
              type="time"
              className={inputClass}
              value={form.end}
              onChange={(event) => setForm((current) => ({ ...current, end: event.target.value }))}
              required
            />
          </label>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink">Bloquear prévia e playlists</p>
            <p className="mt-0.5 text-xs text-ink-soft">
              A prévia da música fica bloqueada. Em Playlists, tocar, avançar e voltar também ficam bloqueados.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.blockPlayback}
            aria-label="Bloquear prévia e playlists"
            onClick={() => setForm((current) => ({ ...current, blockPlayback: !current.blockPlayback }))}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-line transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${form.blockPlayback ? "bg-pine" : "bg-card"}`}
          >
            <span className={`inline-block h-5 w-5 rounded-full shadow transition-transform ${form.blockPlayback ? "translate-x-[1.5rem] bg-white" : "translate-x-1 bg-ink-soft"}`} />
          </button>
        </div>
        <p className="text-xs text-ink-soft">
          As letras entram pelo menu de três pontos de cada música.
        </p>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="h-10 rounded-full bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark disabled:opacity-50"
          >
            {form.id ? "Salvar tema" : "Cadastrar tema"}
          </button>
          {form.id ? (
            <button
              type="button"
              onClick={() => { setForm(emptyForm); clearError(); }}
              className="h-10 rounded-full px-4 text-sm font-medium text-ink-soft hover:bg-paper"
            >
              Cancelar
            </button>
          ) : null}
        </div>
      </form>
      <section className="border-t border-line">
        <h2 className="px-4 pb-2 pt-4 text-sm font-semibold text-ink">Temas cadastrados</h2>
        {themes.length === 0 ? (
          <p className="px-4 pb-6 text-sm text-ink-soft">Nenhum tema cadastrado.</p>
        ) : (
          <ul>
            {themes.map((theme) => (
              <li key={theme.id} className="border-b border-line/80 px-4 py-3">
                <p className="text-sm font-medium text-ink">{serviceThemeSchedule(theme)}</p>
                <p className="mt-0.5 text-xs text-ink-soft">
                  {theme.songIds.length} {theme.songIds.length === 1 ? "letra" : "letras"}
                  {theme.blockPlayback ? " · prévia e playlists bloqueadas" : ""}
                </p>
                <div className="mt-2 flex gap-3">
                  <button type="button" onClick={() => edit(theme)} className="text-sm font-medium text-pine">
                    Editar
                  </button>
                  <button type="button" onClick={() => remove(theme.id)} className="text-sm font-medium text-danger">
                    Excluir
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
