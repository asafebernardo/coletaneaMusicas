import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import PageHeader, { useHeaderIconButtonClass } from "@/components/PageHeader.jsx";
import ThemeAppearancePicker from "@/components/ThemeAppearancePicker.jsx";
import { useSongThemes } from "@/lib/songThemes.js";
import { resolveThemeColors, themeColorClass } from "@/lib/themeAppearance.js";

export default function CategoriesThemesPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("laranja");
  const nameInputRef = useRef(null);
  const { themes, error, isReady, canManage, createTheme } = useSongThemes();
  const themeColors = resolveThemeColors(themes);
  const usedColors = [...themeColors.values()];
  const iconButtonClass = useHeaderIconButtonClass();

  useEffect(() => {
    if (showCreate) nameInputRef.current?.focus();
  }, [showCreate]);

  const submitTheme = (event) => {
    event.preventDefault();
    if (createTheme(name, description, color)) {
      setName("");
      setDescription("");
      setColor("laranja");
      setShowCreate(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Temas"
        subtitle="Temas personalizados"
        backTo="/mais"
        backLabel="Voltar para Mais+"
        actions={canManage ? (
          <button
            type="button"
            onClick={() => setShowCreate((current) => !current)}
            aria-expanded={showCreate}
            aria-label={showCreate ? "Fechar criação de tema" : "Criar tema"}
            className={iconButtonClass(showCreate)}
          >
            <PlusIcon />
          </button>
        ) : null}
      />

      {canManage && showCreate ? (
        <form
          onSubmit={submitTheme}
          className="drop-in space-y-3 border-b border-line bg-card p-4"
        >
          <label htmlFor="song-theme-name" className="block text-sm font-medium text-ink">
            Nome do tema
          </label>
          <input
            ref={nameInputRef}
            id="song-theme-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
            placeholder="Ex.: Páscoa, Gratidão..."
            className="h-10 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
          />
          <label htmlFor="song-theme-description" className="block text-sm font-medium text-ink">
            Descrição do tema
          </label>
          <textarea
            id="song-theme-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={300}
            rows={3}
            placeholder="Ex.: Músicas para celebrar a Páscoa e a ressurreição de Jesus"
            className="w-full resize-y rounded-xl border border-line bg-paper px-3 py-2.5 text-sm leading-snug text-ink placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
          />
          <ThemeAppearancePicker
            color={color}
            onColorChange={setColor}
            unavailableColors={usedColors}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setName("");
                setDescription("");
                setColor("laranja");
                setShowCreate(false);
              }}
              className="inline-flex h-9 items-center rounded-full border border-line px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="inline-flex h-9 items-center rounded-full bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-50"
            >
              Criar tema
            </button>
          </div>
        </form>
      ) : null}

      {error ? (
        <p role="alert" className="px-4 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      {!isReady ? (
        <div className="space-y-2 p-4" aria-hidden>
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="h-14 animate-pulse rounded-xl bg-paper" />
          ))}
        </div>
      ) : themes.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="text-base font-medium">Nenhum tema criado</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-ink-soft">
            {canManage
              ? "Toque em + para criar um tema. Também é possível escolher os temas ao editar uma música, na aba Informações."
              : "Nenhum tema personalizado disponível no momento."}
          </p>
        </div>
      ) : (
        <ul>
          {themes.map((theme) => {
            const colorId = themeColors.get(theme.id) || "laranja";
            return (
              <li key={theme.id} className="border-b border-line/80 last:border-b-0">
                <Link
                  to={`/temas/${encodeURIComponent(theme.id)}`}
                  className="flex min-h-14 w-full min-w-0 items-stretch gap-3 px-4 py-3 text-left hover:bg-paper"
                >
                  <span aria-hidden className={`w-1.5 shrink-0 self-stretch rounded-full bg-current ${themeColorClass(colorId)}`} />
                  <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                    <span className="min-w-0 flex-1">
                      <span className="block whitespace-normal break-words text-[0.9375rem] font-medium leading-snug text-ink">
                        {theme.name}
                      </span>
                      {theme.description ? (
                        <span className="mt-0.5 block whitespace-normal break-words text-xs leading-snug text-ink-soft">
                          {theme.description}
                        </span>
                      ) : null}
                      <span className="mt-0.5 block truncate text-xs leading-snug text-ink-soft">
                        {theme.songIds.length}{" "}
                        {theme.songIds.length === 1 ? "música" : "músicas"}
                      </span>
                    </span>
                    <span aria-hidden className="text-lg leading-none text-ink-soft">
                      ›
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
