import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SongPage from "@/pages/SongPage.jsx";
import { MobileChromeContext, usePhonePreview } from "@/lib/webLayout.js";
import {
  createSong,
  deleteSong,
  messageForSongError,
  updateSong,
  useSongCatalog,
} from "@/api/songs.js";
import SongFormFields, { emptySongForm, songFieldsFrom, songPayloadFrom, SongFormTabs } from "@/components/SongFormFields.jsx";
import { canManageSongs, getSongLyricAuthor } from "@/lib/songs.js";
import { readSongThemes, setSongThemes, songThemeErrorMessage, songThemesFor } from "@/lib/songThemes.js";

function formsEqual(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

const inputClass =
  "w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink outline-none ring-pine focus:ring-2 disabled:opacity-70";

export default function WebSongDesk({ mode = "leitura", onModeChange }) {
  const canManage = canManageSongs();
  const viewMode = canManage && mode === "edicao" ? "edicao" : "leitura";
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const setMode = (next) => {
    if (!canManage) return;
    onModeChange?.(next);
  };
  const { openPreview } = usePhonePreview();
  const { songs, status, error: catalogError } = useSongCatalog();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [screen, setScreen] = useState("list");
  const [form, setForm] = useState(emptySongForm);
  const [tab, setTab] = useState("info");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [undoCount, setUndoCount] = useState(0);
  const historyRef = useRef([]);
  const committedRef = useRef(0);
  const pendingRef = useRef(null);
  const undoTimerRef = useRef(0);

  const selected = songs.find((song) => Number(song.id) === Number(selectedId)) || null;
  const withThemes = (fields, songId) => {
    if (songId == null) return { ...fields, temaIds: [] };
    try {
      return { ...fields, temaIds: songThemesFor(songId, readSongThemes()).map((theme) => theme.id) };
    } catch {
      return { ...fields, temaIds: [] };
    }
  };
  const baseline = screen === "create" || !selected ? emptySongForm : withThemes(songFieldsFrom(selected), selected.id);
  const dirty = !formsEqual(form, baseline);
  const editable = canManage && (screen === "create" || screen === "view");
  const canUndo = undoCount > 0;
  const folded = query.trim().toLocaleLowerCase("pt-BR");
  const visibleSongs = folded
    ? songs.filter((song) =>
        `${song.numero} ${song.titulo} ${getSongLyricAuthor(song)}`.toLocaleLowerCase("pt-BR").includes(folded),
      )
    : songs;

  useEffect(() => {
    if (!confirmDelete) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape" && !saving) setConfirmDelete(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmDelete, saving]);

  const resetHistory = () => {
    window.clearTimeout(undoTimerRef.current);
    pendingRef.current = null;
    historyRef.current = [];
    committedRef.current = 0;
    setUndoCount(0);
  };

  const flushPending = () => {
    if (!pendingRef.current) return;
    window.clearTimeout(undoTimerRef.current);
    historyRef.current = [...historyRef.current, pendingRef.current].slice(-80);
    pendingRef.current = null;
    setUndoCount(historyRef.current.length);
  };

  const updateForm = (updater) => {
    setForm((current) => {
      const next = typeof updater === "function" ? updater(current) : updater;
      if (formsEqual(current, next)) return current;
      if (!pendingRef.current) {
        pendingRef.current = structuredClone(current);
        setUndoCount(historyRef.current.length + 1);
      }
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = window.setTimeout(() => {
        if (!pendingRef.current) return;
        historyRef.current = [...historyRef.current, pendingRef.current].slice(-80);
        pendingRef.current = null;
        setUndoCount(historyRef.current.length);
      }, 500);
      return next;
    });
  };

  useEffect(() => () => window.clearTimeout(undoTimerRef.current), []);

  useEffect(() => {
    if (screen !== "read" && screen !== "view") return;
    if (!pathname.startsWith("/musicas/")) setScreen("list");
  }, [pathname, screen]);

  useEffect(() => {
    const match = pathname.match(/^\/musicas\/(\d+)$/);
    if (!match) return;
    const id = Number(match[1]);
    if (Number(selectedId) === id && screen !== "list") return;
    const song = songs.find((item) => Number(item.id) === id);
    if (!song) return;
    resetHistory();
    setError("");
    setConfirmDelete(false);
    setSelectedId(song.id);
    setForm(withThemes(songFieldsFrom(song), song.id));
    setTab("info");
    setScreen(viewMode === "leitura" ? "read" : "view");
  }, [pathname, songs, selectedId, screen, viewMode]);

  useEffect(() => {
    if (viewMode === "edicao") return;
    if (screen === "create") setScreen("list");
    else if (screen === "view") setScreen(selectedId != null ? "read" : "list");
  }, [viewMode, screen, selectedId]);

  const openSong = (song) => {
    resetHistory();
    setError("");
    setConfirmDelete(false);
    setSelectedId(song.id);
    setForm(withThemes(songFieldsFrom(song), song.id));
    setTab("info");
    setScreen(viewMode === "leitura" ? "read" : "view");
    navigate(`/musicas/${song.id}`);
  };

  const backToList = () => {
    setError("");
    setConfirmDelete(false);
    setScreen("list");
    navigate("/", { state: { fromSong: true } });
  };

  const startCreate = () => {
    resetHistory();
    setError("");
    setConfirmDelete(false);
    setSelectedId(null);
    setForm(structuredClone(emptySongForm));
    setTab("info");
    setScreen("create");
    navigate("/");
  };

  const markSaved = () => {
    committedRef.current = historyRef.current.length;
    setUndoCount(historyRef.current.length);
  };

  const cancelChanges = () => {
    window.clearTimeout(undoTimerRef.current);
    pendingRef.current = null;
    historyRef.current = historyRef.current.slice(0, committedRef.current);
    setUndoCount(historyRef.current.length);
    setForm(structuredClone(baseline));
    setError("");
  };

  const undo = async () => {
    flushPending();
    if (historyRef.current.length === 0) return;
    const previous = historyRef.current[historyRef.current.length - 1];
    const wasSaved = formsEqual(form, baseline);
    historyRef.current = historyRef.current.slice(0, -1);
    if (historyRef.current.length < committedRef.current) committedRef.current = historyRef.current.length;
    setUndoCount(historyRef.current.length);
    setForm(previous);
    setError("");
    if (!wasSaved || !selected) return;
    setSaving(true);
    try {
      const saved = await updateSong(selected.id, songPayloadFrom(previous));
      setSongThemes(saved.id, previous.temaIds);
      setForm(withThemes(songFieldsFrom(saved), saved.id));
      markSaved();
    } catch (err) {
      setError(err?.message?.startsWith("theme_") ? songThemeErrorMessage(err) : messageForSongError(err));
    } finally {
      setSaving(false);
    }
  };

  const save = async () => {
    flushPending();
    if (!form.titulo.trim()) {
      setTab("info");
      setError(messageForSongError(new Error("titulo_invalido")));
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (screen === "create") {
        const saved = await createSong(songPayloadFrom(form));
        if (typeof saved?.id === "number") setSongThemes(saved.id, form.temaIds);
        setSelectedId(saved.id);
        setForm(withThemes(songFieldsFrom(saved), saved.id));
        setScreen("view");
        markSaved();
        navigate(`/musicas/${saved.id}`);
      } else if (selected) {
        const saved = await updateSong(selected.id, songPayloadFrom(form));
        setSongThemes(saved.id, form.temaIds);
        setForm(withThemes(songFieldsFrom(saved), saved.id));
        markSaved();
        navigate(`/musicas/${selected.id}`, { replace: true });
      }
    } catch (err) {
      setError(err?.message?.startsWith("theme_") ? songThemeErrorMessage(err) : messageForSongError(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!selected) return;
    setSaving(true);
    setError("");
    try {
      await deleteSong(selected.id);
      resetHistory();
      setSelectedId(null);
      setForm(structuredClone(emptySongForm));
      setScreen("list");
      setConfirmDelete(false);
      navigate("/", { replace: true });
    } catch (err) {
      setError(messageForSongError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-1 flex-col border-r border-line bg-card">
      {screen === "list" ? (
        <>
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-ink">Músicas</h2>
              <p className="text-xs text-ink-soft">
                {viewMode === "leitura" ? "Clique em uma música para ler." : "Clique em uma música para ver os dados."}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {canManage ? (
              <div className="inline-flex h-9 items-center rounded-full border border-line bg-paper p-0.5" role="group" aria-label="Exibição">
                <button
                  type="button"
                  aria-pressed={mode === "leitura"}
                  onClick={() => setMode("leitura")}
                  className={mode === "leitura" ? modeButtonOn : modeButtonOff}
                >
                  <ReadIcon />
                  Leitura
                </button>
                <button
                  type="button"
                  aria-pressed={mode === "edicao"}
                  onClick={() => setMode("edicao")}
                  className={mode === "edicao" ? modeButtonOn : modeButtonOff}
                >
                  <EditIcon />
                  Edição
                </button>
              </div>
              ) : null}
              {canManage ? (
                <button
                  type="button"
                  onClick={startCreate}
                  className="inline-flex h-9 items-center rounded-full bg-pine px-4 text-xs font-semibold text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                >
                  Nova
                </button>
              ) : null}
            </div>
          </header>
          <div className="shrink-0 p-3">
            <input
              className={inputClass}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar música"
              aria-label="Buscar música"
              type="search"
            />
          </div>
          {catalogError ? <p className="px-3 text-sm text-danger">{catalogError}</p> : null}
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {status === "loading" ? (
              <li className="px-4 py-6 text-sm text-ink-soft">Carregando…</li>
            ) : visibleSongs.length === 0 ? (
              <li className="px-4 py-6 text-sm text-ink-soft">Nenhuma música.</li>
            ) : (
              visibleSongs.map((song) => (
                <li key={song.id} className="border-b border-line/80">
                  <button
                    type="button"
                    onClick={() => openSong(song)}
                    className="flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pine"
                  >
                    <span className="w-[3ch] shrink-0 text-right tabular-nums text-sm text-ink-soft">
                      {String(song.numero).padStart(3, "0")}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{song.titulo}</span>
                    <span aria-hidden className="text-lg leading-none text-ink-soft">›</span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </>
      ) : screen === "read" ? (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <MobileChromeContext.Provider value={true}>
            <SongPage songId={selectedId} />
          </MobileChromeContext.Provider>
        </div>
      ) : (
        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(event) => {
            event.preventDefault();
            if (dirty) save();
          }}
        >
          <header className="flex shrink-0 items-center gap-3 border-b border-line bg-paper pl-2 pr-3">
            <button
              type="button"
              onClick={backToList}
              aria-label="Voltar à lista"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              <span aria-hidden className="text-xl leading-none">‹</span>
            </button>
            <div className="min-w-0 flex-1 py-2.5">
              <h2 className="truncate text-sm font-semibold text-ink">
                {screen === "create" ? "Nova música" : selected?.titulo || "Dados da música"}
              </h2>
              {dirty ? (
                <p role="status" className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-ink-soft">
                  <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-pine" />
                  Alterações não salvas
                </p>
              ) : null}
            </div>
            <SongFormTabs tab={tab} onTabChange={setTab} className="shrink-0 self-end pt-2" />
          </header>
          <div className={tab === "projecao" ? "flex min-h-0 flex-1 flex-col overflow-hidden p-3" : tab === "info" ? "flex min-h-0 flex-1 flex-col overflow-hidden px-4 py-4" : "min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4"}>
            {error ? (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            ) : null}
            <SongFormFields
              form={form}
              setForm={updateForm}
              setError={setError}
              readOnly={!editable}
              tab={tab}
              onTabChange={setTab}
              showTabs={false}
            />
          </div>
          {editable ? (
            <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-line px-4 py-3">
              {screen === "view" && canManage && selected ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  aria-label="Deletar"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-transparent text-danger hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                >
                  <TrashIcon />
                </button>
              ) : null}
              {screen === "view" && selected ? (
                <button
                  type="button"
                  onClick={openPreview}
                  aria-label="Ver no celular"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-transparent text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                >
                  <PhoneIcon />
                </button>
              ) : null}
              <button type="button" onClick={undo} disabled={!canUndo || saving} className={canUndo && !saving ? ghostButton : disabledButton}>
                <UndoIcon />
                Desfazer
              </button>
              <button type="button" onClick={cancelChanges} disabled={!dirty || saving} className={dirty && !saving ? ghostButton : disabledButton}>
                <CancelIcon />
                Cancelar alteração
              </button>
              <button type="submit" disabled={!dirty || saving} className={dirty ? primaryButton : disabledButton}>
                <SaveIcon />
                {saving ? "Salvando…" : "Salvar"}
              </button>
            </footer>
          ) : null}
        </form>
      )}
      {confirmDelete && selected ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => {
            if (!saving) setConfirmDelete(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-song-title"
            className="w-full max-w-sm rounded-2xl border border-line bg-card p-5 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 id="delete-song-title" className="text-base font-semibold text-ink">
              Quer mesmo deletar?
            </h3>
            <p className="mt-2 text-sm text-ink-soft">
              “{selected.titulo}” sai do catálogo. A prévia e a capa também saem.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={saving}
                autoFocus
                className={ghostButton}
              >
                <CancelIcon />
                Cancelar
              </button>
              <button
                type="button"
                onClick={remove}
                disabled={saving}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-danger bg-danger-soft px-3 text-xs font-semibold text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger disabled:opacity-60"
              >
                <TrashIcon />
                {saving ? "Apagando…" : "Deletar"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

const modeButtonOn =
  "inline-flex h-8 items-center gap-1.5 rounded-full bg-card px-3 text-xs font-semibold text-ink shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";
const modeButtonOff =
  "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-ink-soft hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";

function ReadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5Z" />
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3" />
      <path d="M8 8h8" />
      <path d="M8 12h8" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20h4l10-10-4-4L4 16v4Z" />
      <path d="m13 7 4 4" />
    </svg>
  );
}

const ghostButton =
  "inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";
const primaryButton =
  "inline-flex h-9 items-center gap-1.5 rounded-full bg-pine px-3 text-xs font-semibold text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60";
const disabledButton =
  "inline-flex h-9 cursor-not-allowed items-center gap-1.5 rounded-full border border-line bg-line px-3 text-xs font-semibold text-ink-soft";

function UndoIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H12" />
    </svg>
  );
}

function CancelIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8" />
      <path d="m9 9 6 6" />
      <path d="m15 9-6 6" />
    </svg>
  );
}

function SaveIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 4h11l3 3v13H5Z" />
      <path d="M8 4v5h7" />
      <path d="M8 20v-6h8v6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M11 18h2" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M16.5 4.478v.227a48.816 48.816 0 0 1 3.878.512.75.75 0 1 1-.256 1.478l-.209-.035-1.005 13.07a3 3 0 0 1-2.991 2.77H8.084a3 3 0 0 1-2.991-2.77L4.087 6.66l-.209.035a.75.75 0 0 1-.256-1.478A48.567 48.567 0 0 1 7.5 4.705v-.227c0-1.564 1.213-2.9 2.816-2.951a52.662 52.662 0 0 1 3.369 0c1.603.05 2.815 1.387 2.815 2.951Zm-6.136-1.452a51.196 51.196 0 0 1 3.273 0C14.39 3.05 15 3.684 15 4.478v.113a49.488 49.488 0 0 0-6 0v-.113c0-.794.609-1.428 1.364-1.452Zm-.355 5.945a.75.75 0 1 0-1.5.058l.347 9a.75.75 0 0 0 1.499-.058l-.346-9Zm5.48.058a.75.75 0 1 0-1.498-.058l-.347 9a.75.75 0 0 0 1.5.058l.345-9Z"
        clipRule="evenodd"
      />
    </svg>
  );
}
