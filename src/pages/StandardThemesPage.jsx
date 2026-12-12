import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHeader, { useHeaderIconButtonClass } from "@/components/PageHeader.jsx";
import { useStandardThemes } from "@/lib/standardThemes.js";

export default function StandardThemesPage() {
  const navigate = useNavigate();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const nameInputRef = useRef(null);
  const { themes, error, isReady, createTheme, canManage } = useStandardThemes();
  const iconButtonClass = useHeaderIconButtonClass();

  useEffect(() => {
    if (showCreate) nameInputRef.current?.focus();
  }, [showCreate]);

  const submitTheme = (event) => {
    event.preventDefault();
    if (!canManage) return;
    if (createTheme(name)) {
      setName("");
      setShowCreate(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Listas da comunidade"
        subtitle="Repertórios sugeridos pela administração"
        backTo="/category-themes"
        backLabel="Voltar para Categorias"
        actions={canManage ? (
          <button
            type="button"
            onClick={() => setShowCreate((current) => !current)}
            aria-expanded={showCreate}
            aria-label={showCreate ? "Fechar criação de lista" : "Criar lista"}
            className={iconButtonClass(showCreate)}
          >
            <PlusIcon />
          </button>
        ) : null}
      />

      {showCreate && canManage ? (
        <form
          onSubmit={submitTheme}
          className="drop-in space-y-3 border-b border-line bg-card p-4"
        >
          <label htmlFor="standard-theme-name" className="block text-sm font-medium text-ink">
            Nome da lista
          </label>
          <input
            ref={nameInputRef}
            id="standard-theme-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
            placeholder="Ex.: Domingo, Quarta-feira..."
            className="h-10 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setName("");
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
              Criar lista
            </button>
          </div>
        </form>
      ) : null}

      {error ? (
        <p role="alert" className="px-4 py-2 text-sm text-danger">{error}</p>
      ) : null}

      {!isReady ? (
        <div className="space-y-2 p-4" aria-hidden>
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="h-14 animate-pulse rounded-xl bg-paper" />
          ))}
        </div>
      ) : themes.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="text-base font-medium">Nenhuma lista da comunidade</p>
          {canManage ? (
            <p className="mx-auto mt-1 max-w-xs text-sm text-ink-soft">
              Toque em + para criar uma lista da comunidade.
            </p>
          ) : (
            <p className="mx-auto mt-1 max-w-xs text-sm text-ink-soft">
              A administração ainda não publicou listas para esta comunidade.
            </p>
          )}
        </div>
      ) : (
        <ul>
          {themes.map((theme) => (
            <li key={theme.id} className="border-b border-line/80 last:border-b-0">
              <Link
                to={`/standard-themes/${encodeURIComponent(theme.id)}`}
                className="flex min-h-14 w-full min-w-0 items-stretch gap-3 px-4 py-3 text-left hover:bg-paper"
              >
                <span className="flex w-[3ch] shrink-0 items-center justify-center self-center text-pine">
                  <CollectionIcon />
                </span>
                <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
                <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.9375rem] font-medium text-ink">
                      {theme.name}
                    </span>
                    <span className="mt-0.5 block truncate text-xs leading-snug text-ink-soft">
                      {theme.songIds.length} {theme.songIds.length === 1 ? "música" : "músicas"}
                    </span>
                  </span>
                  <span aria-hidden className="text-lg leading-none text-ink-soft">›</span>
                </span>
              </Link>
            </li>
          ))}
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

function CollectionIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 5.5h16M4 12h16M4 18.5h16" />
      <circle cx="7" cy="5.5" r="1" fill="currentColor" />
      <circle cx="7" cy="12" r="1" fill="currentColor" />
      <circle cx="7" cy="18.5" r="1" fill="currentColor" />
    </svg>
  );
}