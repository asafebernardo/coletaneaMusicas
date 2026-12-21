import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import MarqueeText from "@/components/MarqueeText.jsx";
import PageHeader, { useHeaderIconButtonClass } from "@/components/PageHeader.jsx";
import ThemeAppearancePicker from "@/components/ThemeAppearancePicker.jsx";
import { listSongs, messageForSongError } from "@/api/songs.js";
import { filterSongs } from "@/lib/songs.js";
import { useSongThemes } from "@/lib/songThemes.js";
import { resolveThemeColors } from "@/lib/themeAppearance.js";

export default function SongThemePage() {
  const { themeId } = useParams();
  const navigate = useNavigate();
  const {
    themes,
    error: themeError,
    isReady,
    canManage,
    updateTheme,
    deleteTheme,
    removeSong,
  } = useSongThemes();
  const [songs, setSongs] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [showEdit, setShowEdit] = useState(false);
  const [editedName, setEditedName] = useState("");
  const [editedDescription, setEditedDescription] = useState("");
  const [editedColor, setEditedColor] = useState("laranja");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const editInputRef = useRef(null);
  const iconButtonClass = useHeaderIconButtonClass();
  const themeIndex = themes.findIndex((item) => item.id === themeId);
  const theme = themeIndex >= 0 ? themes[themeIndex] : null;
  const themeColors = resolveThemeColors(themes);
  const currentThemeColor = theme ? themeColors.get(theme.id) || "laranja" : "laranja";
  const unavailableColors = [...themeColors.entries()]
    .filter(([id]) => id !== theme?.id)
    .map(([, color]) => color);
  const themeSongIds = theme?.songIds || [];
  const includedIds = useMemo(() => new Set(themeSongIds), [themeSongIds]);
  const themeSongs = useMemo(
    () => filterSongs(songs, "").filter((song) => includedIds.has(Number(song.id))),
    [includedIds, songs],
  );

  useEffect(() => {
    if (showEdit) editInputRef.current?.focus();
  }, [showEdit]);

  useEffect(() => {
    let active = true;
    listSongs()
      .then((data) => {
        if (!active) return;
        setSongs(Array.isArray(data) ? data : []);
        setStatus("ready");
      })
      .catch((loadError) => {
        if (!active) return;
        setError(messageForSongError(loadError));
        setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [canManage]);

  const removeSongFromCurrentTheme = (songId) => {
    if (theme) removeSong(theme.id, songId);
  };

  const saveThemeName = (event) => {
    event.preventDefault();
    if (theme && updateTheme(theme.id, editedName, editedDescription, editedColor)) setShowEdit(false);
  };

  const removeCurrentTheme = () => {
    if (theme && deleteTheme(theme.id)) navigate("/categorias-temas", { replace: true });
  };

  return (
    <>
      <PageHeader
        title={theme?.name || "Tema"}
        subtitle={theme?.description || "Músicas deste tema"}
        backTo="/categorias-temas"
        backLabel="Voltar para Temas"
        actions={theme && canManage ? (
          <>
            <button
              type="button"
              onClick={() => {
                setEditedName(theme.name);
                setEditedDescription(theme.description || "");
                setEditedColor(currentThemeColor);
                setConfirmDelete(false);
                setShowEdit((current) => !current);
              }}
              aria-label="Editar tema"
              title="Editar tema"
              className={iconButtonClass(showEdit)}
            >
              <EditIcon />
            </button>
            <button
              type="button"
              onClick={() => {
                setShowEdit(false);
                setConfirmDelete((current) => !current);
              }}
              aria-label="Remover tema"
              title="Remover tema"
              aria-expanded={confirmDelete}
              className={iconButtonClass(confirmDelete)}
            >
              <TrashIcon />
            </button>
            <Link
              to={`/temas/${encodeURIComponent(theme.id)}/adicionar`}
              aria-label="Adicionar músicas ao tema"
              className={iconButtonClass(false)}
            >
              <PlusIcon />
            </Link>
          </>
        ) : null}
      />

      {theme && canManage && showEdit ? (
        <form onSubmit={saveThemeName} className="drop-in space-y-3 border-b border-line bg-card p-4">
          <label htmlFor="edit-theme-name" className="block text-sm font-medium text-ink">
            Nome do tema
          </label>
          <input
            ref={editInputRef}
            id="edit-theme-name"
            value={editedName}
            onChange={(event) => setEditedName(event.target.value)}
            maxLength={80}
            className="h-10 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink outline-none ring-pine focus:ring-2"
          />
          <label htmlFor="edit-theme-description" className="block text-sm font-medium text-ink">
            Descrição do tema
          </label>
          <textarea
            id="edit-theme-description"
            value={editedDescription}
            onChange={(event) => setEditedDescription(event.target.value)}
            maxLength={300}
            rows={3}
            className="w-full resize-y rounded-xl border border-line bg-paper px-3 py-2.5 text-sm leading-snug text-ink placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
            placeholder="Descreva o objetivo ou o momento de uso deste tema"
          />
          <ThemeAppearancePicker
            color={editedColor}
            onColorChange={setEditedColor}
            unavailableColors={unavailableColors}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowEdit(false)}
              className="inline-flex h-9 items-center rounded-full border border-line px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!editedName.trim()}
              className="inline-flex h-9 items-center rounded-full bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-50"
            >
              Salvar nome
            </button>
          </div>
        </form>
      ) : null}

      {theme && canManage && confirmDelete ? (
        <section
          aria-label="Confirmar remoção do tema"
          className="drop-in border-b border-line bg-card px-4 py-3"
        >
          <p className="text-sm text-ink">
            Remover o tema <strong>{theme.name}</strong>? As músicas do catálogo não serão apagadas.
          </p>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="inline-flex h-9 items-center rounded-full border border-line px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={removeCurrentTheme}
              className="inline-flex h-9 items-center rounded-full bg-danger px-4 text-sm font-semibold text-white hover:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
            >
              Remover tema
            </button>
          </div>
        </section>
      ) : null}

      {themeError ? (
        <p role="alert" className="px-4 py-2 text-sm text-danger">
          {themeError}
        </p>
      ) : null}

      {!isReady ? (
        <div className="space-y-2 p-4" aria-hidden>
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="h-14 animate-pulse rounded-xl bg-paper" />
          ))}
        </div>
      ) : !theme ? (
        <div className="px-6 py-16 text-center">
          <p className="text-base font-medium">Tema não encontrado</p>
          <Link to="/categorias-temas" className="mt-3 inline-block text-sm font-medium text-pine underline">
            Voltar para Temas
          </Link>
        </div>
      ) : (
        <>
          {status === "loading" ? (
            <div className="space-y-2 p-4" aria-hidden>
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="h-14 animate-pulse rounded-xl bg-paper" />
              ))}
            </div>
          ) : status === "error" ? (
            <p role="alert" className="px-4 py-10 text-center text-sm text-danger">
              {error}
            </p>
          ) : themeSongs.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-base font-medium">Nenhuma música neste tema</p>
              <p className="mx-auto mt-1 max-w-xs text-sm text-ink-soft">
                {canManage
                  ? "Toque em + para adicionar músicas. Uma música pode estar em vários temas."
                  : "Nenhuma música disponível neste tema no momento."}
              </p>
            </div>
          ) : (
            <ul>
              {themeSongs.map((song) => (
                <li
                  key={song.id}
                  className="flex min-w-0 items-stretch border-b border-line/80 px-2 last:border-b-0"
                >
                  <Link
                    to={`/musicas/${song.id}`}
                    state={{ categoryReturn: `/temas/${encodeURIComponent(theme.id)}` }}
                    className="flex min-h-14 min-w-0 flex-1 items-stretch gap-3 px-2 py-3 hover:bg-paper"
                  >
                    <span className="flex w-[3ch] shrink-0 items-center justify-end self-center text-[0.9375rem] font-medium tabular-nums">
                      {String(song.numero).padStart(3, "0")}
                    </span>
                    <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
                    <span className="flex min-w-0 flex-1 items-center">
                      <MarqueeText text={song.titulo} className="text-[0.9375rem] font-medium" />
                    </span>
                  </Link>
                  {canManage ? (
                    <button
                      type="button"
                      onClick={() => removeSongFromCurrentTheme(song.id)}
                      aria-label={`Remover ${song.titulo} do tema ${theme.name}`}
                      title="Remover do tema"
                      className="inline-flex min-h-14 shrink-0 items-center justify-center px-3 text-ink-soft hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                    >
                      <RemoveIcon />
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </>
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

function EditIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
    </svg>
  );
}

function RemoveIcon() {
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
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12h8" />
    </svg>
  );
}
