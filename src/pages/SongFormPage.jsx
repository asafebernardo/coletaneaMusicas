import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { canManageSongs } from "@/lib/songs.js";
import { createSong, getSong, messageForSongError, updateSong } from "@/api/songs.js";
import SongFormFields, { emptySongForm, songFieldsFrom, songPayloadFrom, SongFormTabs } from "@/components/SongFormFields.jsx";
import { readPublishedSongThemes, readSongThemes, setSongThemes, songThemeErrorMessage, songThemesFor } from "@/lib/songThemes.js";

const VALID_TABS = new Set(["letra", "arranjo", "cifra", "info"]);

export default function SongFormPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const editing = id != null;
  const numericId = Number(id);
  const initialTab = searchParams.get("aba");
  const returnTo =
    editing && searchParams.get("returnTo") === "/admin/previews"
      ? "/admin/previews"
      : null;
  const [form, setForm] = useState(emptySongForm);
  const [contentTab, setContentTab] = useState(
    VALID_TABS.has(initialTab) ? initialTab : "info",
  );
  const [status, setStatus] = useState(editing ? "loading" : "ready");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return undefined;
    if (!Number.isInteger(numericId)) {
      setStatus("missing");
      return undefined;
    }
    setStatus("loading");
    let active = true;
    Promise.all([
      getSong(numericId),
      canManageSongs() ? readSongThemes() : readPublishedSongThemes().catch(() => []),
    ])
      .then(([song, publishedThemes]) => {
        if (!active) return;
        let songThemes = [];
        try {
          songThemes = songThemesFor(song.id, publishedThemes).map((theme) => theme.id);
        } catch {
          songThemes = [];
        }
        setForm({ ...songFieldsFrom(song), temaIds: songThemes });
        setStatus("ready");
      })
      .catch((err) => {
        if (!active) return;
        setStatus(err.status === 404 ? "missing" : "error");
        setError(messageForSongError(err));
      });
    return () => {
      active = false;
    };
  }, [editing, numericId]);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.titulo.trim()) {
      setContentTab("info");
      setError(messageForSongError(new Error("titulo_invalido")));
      return;
    }
    setSaving(true);
    setError("");
    try {
      const saved = editing
        ? await updateSong(numericId, songPayloadFrom(form))
        : await createSong(songPayloadFrom(form));
      if (canManageSongs() && typeof saved?.id === "number") {
        try {
          setSongThemes(saved.id, form.temaIds);
        } catch (themeError) {
          setError(songThemeErrorMessage(themeError));
          setSaving(false);
          return;
        }
      }
      navigate(returnTo || `/musicas/${saved.id}`, { replace: true });
    } catch (err) {
      setError(messageForSongError(err));
      setSaving(false);
    }
  };

  return (
    <div className="song-enter flex h-full min-h-0 flex-1 flex-col overflow-x-clip">
      <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-1 border-b border-pine-dark bg-pine px-2 text-white shadow-sm landscape-mobile:h-11">
        <Link
          to={returnTo || (editing ? `/musicas/${id}` : "/")}
          className="inline-flex h-10 w-10 landscape-mobile:h-8 landscape-mobile:w-8 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label="Voltar"
        >
          <span aria-hidden className="text-xl leading-none">
            ‹
          </span>
        </Link>
        <h1 className="min-w-0 flex-1 truncate px-1 text-base font-semibold text-white">
          {editing ? "Editar música" : "Nova música"}
        </h1>
      </header>

      {status === "loading" ? (
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4" aria-hidden>
          <div className="h-11 animate-pulse rounded-xl bg-paper" />
          <div className="h-11 animate-pulse rounded-xl bg-paper" />
          <div className="h-48 animate-pulse rounded-xl bg-paper" />
        </div>
      ) : status === "missing" ? (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-16 text-center">
          <p className="text-base font-medium">Música não encontrada</p>
          <Link to="/" className="mt-3 inline-block text-sm font-medium text-pine hover:underline">
            Voltar à lista
          </Link>
        </div>
      ) : (
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={submit}>
          <div className="flex shrink-0 items-end border-b border-line bg-paper px-3">
            <SongFormTabs tab={contentTab} onTabChange={setContentTab} className="pt-2" />
          </div>
          <div className={contentTab === "projecao" ? "flex min-h-0 flex-1 flex-col overflow-hidden p-3" : "min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4"}>
            <SongFormFields
              form={form}
              setForm={setForm}
              setError={setError}
              tab={contentTab}
              onTabChange={setContentTab}
              showTabs={false}
            />
          </div>

          <div className="shrink-0 border-t border-line bg-card px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] landscape-mobile:py-2">
            {error ? <p className="mb-2 text-sm text-danger">{error}</p> : null}
            <div className="flex justify-end gap-2">
              <Link
                to={returnTo || (editing ? `/musicas/${id}` : "/")}
                className="inline-flex h-10 items-center rounded-lg border border-line px-3 text-sm hover:bg-paper"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                className="h-10 rounded-lg bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark disabled:opacity-60"
                disabled={saving}
              >
                {saving ? "Salvando…" : "Salvar"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
