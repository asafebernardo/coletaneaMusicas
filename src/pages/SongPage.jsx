import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { deleteSong, getSong, messageForSongError, useSongCatalog } from "@/api/songs.js";
import FavoriteButton from "@/components/FavoriteButton.jsx";
import Lyrics from "@/components/Lyrics.jsx";
import MarqueeText from "@/components/MarqueeText.jsx";
import SongPreview, { SongPreviewToggle } from "@/components/SongPreview.jsx";
import SongDetailsFull from "@/components/SongDetails.jsx";
import SongProjection from "@/components/SongProjection.jsx";
import SongScroll from "@/components/SongScroll.jsx";
import TransposeBar from "@/components/TransposeBar.jsx";
import {
  detectSongKey,
  songHasChords,
  transposeChordLines,
  transposeKeyLabel,
} from "@/lib/chords.js";
import {
  canManageSongs,
  fontLimits,
  getSongLyricAuthor,
  readDefaultSongView,
  readFontSize,
  readShowChronological,
  writeFontSize,
} from "@/lib/songs.js";
import { useFavorites } from "@/lib/favorites.js";
import { useCreditsPreference } from "@/lib/creditsPreference.js";
import { useMusicPlayer } from "@/lib/musicPlayer.jsx";
import { getAccentHex, useAccent, useTheme } from "@/lib/theme.js";
import { useMobileChrome } from "@/lib/webLayout.js";
import { songHasVoices } from "@/lib/voices.js";

const barItem =
  "flex h-14 landscape-mobile:h-10 flex-col landscape-mobile:flex-row items-center justify-center gap-0.5 landscape-mobile:gap-1.5 text-[0.6875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";
const barOn = "text-pine";
const barOff = "text-ink-soft hover:text-ink";

export default function SongPage({ songId, projectionStage = false }) {
  const canManage = canManageSongs() && !useMobileChrome();
  const { id: routeId } = useParams();
  const id = songId != null ? String(songId) : routeId;
  const location = useLocation();
  const navigate = useNavigate();
  const returnPath = location.state?.categoryReturn;
  const categoryReturn = typeof returnPath === "string" &&
    (returnPath.startsWith("/categorias/") || ["/catalogo/letras", "/catalogo/vozes"].includes(returnPath))
    ? returnPath : "/";
  const requestedView = ["letra", "vozes"].includes(location.state?.viewMode) ? location.state.viewMode : null;
  const numericId = Number(id);
  const idOk = Number.isInteger(numericId);
  const [song, setSong] = useState(null);
  const [status, setStatus] = useState(idOk ? "loading" : "missing");
  const [error, setError] = useState("");
  const [fontSize, setFontSize] = useState(readFontSize);
  const [showChronological] = useState(readShowChronological);
  const [showVoices, setShowVoices] = useState(false);
  const [showChords, setShowChords] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [transpose, setTranspose] = useState(0);
  const [selectedKey, setSelectedKey] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const presentRef = useRef(null);
  const { songs } = useSongCatalog();
  const { favoriteIds, favoriteError, toggleFavorite } = useFavorites();
  const { visible: showCredits, error: creditsError } = useCreditsPreference();
  const { currentSong, playbackError } = useMusicPlayer();
  const theme = useTheme();
  const accent = useAccent();
  const activeColor = getAccentHex(theme, accent);
  const isFavorite = favoriteIds.includes(Number(song?.id));
  const isCurrentSong = Boolean(song && currentSong?.id === song.id);
  const hasVoices = songHasVoices(song);
  const lockLyricsToVoices = hasVoices && Boolean(song?.somenteVozes);
  const activeVoices = (showVoices || lockLyricsToVoices) && !showChords;
  const hasChords = songHasChords(song);
  const baseKey = detectSongKey(song?.cifraLetra, song?.cifraRefrao);
  const currentKey =
    transpose === 0
      ? baseKey
      : selectedKey || (baseKey ? transposeKeyLabel(baseKey, transpose) : "");
  const preferFlats = String(currentKey || baseKey || "").includes("b");
  const cifraLetraView = showChords
    ? transposeChordLines(song?.cifraLetra, transpose, preferFlats)
    : song?.cifraLetra;
  const cifraRefraoView = showChords
    ? transposeChordLines(song?.cifraRefrao, transpose, preferFlats)
    : song?.cifraRefrao;

  useEffect(() => {
    if (!idOk) return undefined;
    let active = true;
    getSong(numericId)
      .then((data) => {
        if (!active) return;
        setSong(data);
        const defaultView = requestedView || readDefaultSongView();
        const hasSongVoices = songHasVoices(data);
        const hasSongChords = songHasChords(data);
        setShowVoices(
          hasSongVoices &&
            (defaultView === "vozes" || Boolean(data?.somenteVozes)),
        );
        setShowChords(defaultView === "cifra" && hasSongChords);
        setShowSettings(false);
        setShowInfo(false);
        setTranspose(0);
        setSelectedKey("");
        setStatus("ready");
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 404) {
          setStatus("missing");
          return;
        }
        setError(messageForSongError(err));
        setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [idOk, numericId, requestedView]);

  useEffect(() => {
    if (!idOk) return;
    const fresh = songs.find((item) => Number(item.id) === numericId);
    if (fresh) setSong(fresh);
  }, [songs, idOk, numericId]);

  const goBack = (event) => {
    if (
      leaving ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    event.preventDefault();
    setLeaving(true);
    window.setTimeout(() => navigate(categoryReturn, { state: { fromSong: true } }), 190);
  };

  const changeFont = (delta) => {
    setFontSize((current) => {
      const next = Math.min(fontLimits.max, Math.max(fontLimits.min, current + delta));
      writeFontSize(next);
      return next;
    });
  };

  const remove = async () => {
    setRemoving(true);
    try {
      await deleteSong(numericId);
      navigate("/", { replace: true });
    } catch (err) {
      setError(messageForSongError(err));
      setRemoving(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div
      className={`${leaving ? "song-leave" : "song-enter"} relative flex h-full min-h-0 flex-1 flex-col overflow-hidden`}
    >
      <header className={projectionStage
        ? "relative z-20 flex shrink-0 items-center gap-3 border-b border-line bg-paper pl-2 pr-3"
        : "relative z-20 flex h-14 shrink-0 items-center border-b border-pine-dark bg-pine px-2 text-white shadow-sm landscape-mobile:h-11"}>
        <div className={`flex min-w-0 flex-1 items-center gap-1 ${projectionStage ? "py-2" : "w-full"}`}>
          <Link
            to={categoryReturn}
            state={{ fromSong: true }}
            onClick={goBack}
            className={`inline-flex h-10 w-10 landscape-mobile:h-8 landscape-mobile:w-8 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 ${
              projectionStage
                ? "text-ink hover:bg-card focus-visible:ring-pine"
                : "text-white/85 hover:bg-white/15 hover:text-white focus-visible:ring-white"
            }`}
            aria-label="Voltar à lista"
          >
            <span aria-hidden className="text-xl leading-none">
              ‹
            </span>
          </Link>
          <div className="min-w-0 flex-1 px-1">
            {song ? (
              <h1 className={`flex min-h-6 min-w-0 items-stretch gap-3 ${projectionStage ? "text-ink" : "text-white"}`}>
                <span className="flex w-[3ch] shrink-0 items-center justify-end text-base font-semibold tabular-nums leading-tight">
                  {String(song.numero).padStart(3, "0")}
                </span>
                <span aria-hidden className={`w-px shrink-0 self-stretch ${projectionStage ? "bg-line" : "bg-white/35"}`} />
                <span className="flex min-w-0 flex-1 flex-col justify-center">
                  <MarqueeText text={song.titulo} className="text-base font-semibold leading-tight" />
                  {projectionStage && getSongLyricAuthor(song) ? (
                    <span className="mt-0.5 truncate text-[0.625rem] leading-tight text-ink-soft">
                      {getSongLyricAuthor(song)}
                    </span>
                  ) : showCredits && (getSongLyricAuthor(song) || song.ano) ? (
                    <span className="mt-0.5 truncate text-[0.625rem] leading-tight text-white/75">
                      {[getSongLyricAuthor(song), song.ano].filter(Boolean).join(" · ")}
                    </span>
                  ) : null}
                </span>
              </h1>
            ) : (
              <p className={`text-sm font-medium ${projectionStage ? "text-ink" : "text-white"}`}>Coletânea</p>
            )}
          </div>
          {projectionStage && song && hasVoices ? (
            <div className="inline-flex h-8 shrink-0 items-center rounded-full border border-line bg-paper p-0.5" role="group" aria-label="Vozes">
              {[
                { label: "Letra", on: false },
                { label: "Vozes", on: true },
              ].map((option) => {
                const selected = activeVoices === option.on;
                return (
                  <button
                    key={option.label}
                    type="button"
                    aria-pressed={selected}
                    disabled={lockLyricsToVoices}
                    onClick={() => {
                      setShowChords(false);
                      setTranspose(0);
                      setSelectedKey("");
                      setShowVoices(option.on);
                    }}
                    className={`inline-flex h-7 min-w-14 items-center justify-center rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-50 ${
                      selected ? "border border-line bg-card text-ink shadow-sm" : "text-ink-soft hover:bg-card hover:text-ink"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          ) : null}
          <SongPreviewToggle song={song} surface={projectionStage ? "paper" : "pine"} />
          {song ? (
            projectionStage ? (
              <button
                type="button"
                aria-label="Dados da música"
                aria-expanded={showInfo}
                onClick={() => setShowInfo(true)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-card hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
              >
                <InfoIcon />
              </button>
            ) : (
              <Link
                to={`/musicas/${song.id}/info`}
                state={{ categoryReturn, viewMode: requestedView }}
                aria-label="Dados da música"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8"
              >
                <InfoIcon />
              </Link>
            )
          ) : null}
          {song ? (
            <FavoriteButton
              variant="header"
              surface={projectionStage ? "paper" : "pine"}
              favorite={isFavorite}
              onToggle={() => toggleFavorite(song.id)}
            />
          ) : null}
        </div>
        {projectionStage && song ? (
          <div className="flex shrink-0 items-center gap-2 py-2">
            <button
              type="button"
              onClick={() => presentRef.current?.()}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-pine px-3 text-xs font-semibold text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              <ProjectorIcon />
              Apresentar
            </button>
          </div>
        ) : null}
      </header>

      {projectionStage && showInfo && song ? (
        <SongInfoModal song={song} onClose={() => setShowInfo(false)} />
      ) : null}

      <SongPreview song={song} />

      {projectionStage && status === "ready" && song ? (
        <div
          className="flex min-h-0 flex-1 flex-col overflow-hidden p-3"
          onClick={() => {
            setShowSettings(false);
            setConfirmDelete(false);
          }}
        >
          <SongProjection
            key={`${song.id}-${activeVoices ? "vozes" : "letra"}`}
            readOnly
            presentRef={presentRef}
            form={{
              titulo: song.titulo || "",
              grupo: song.grupo || "",
              autor: song.autor || "",
              letra: activeVoices && String(song.letraVozes || "").trim() ? song.letraVozes : (song.letra || ""),
              refrao: activeVoices && String(song.letraVozes || "").trim() ? "" : (song.refrao || ""),
              letraVozes: song.letraVozes || "",
              cronologica: Boolean(song.cronologica),
              refraoPrimeiro: Boolean(song.refraoPrimeiro),
            }}
          />
        </div>
      ) : (
      <SongScroll
        onContentClick={() => {
          setShowSettings(false);
          setConfirmDelete(false);
        }}
      >
        {creditsError ? <p role="alert" className="px-4 pt-3 text-sm text-danger">{creditsError}</p> : null}
        {status === "loading" ? (
          <div className="space-y-3 p-5" aria-hidden>
            <div className="h-4 w-2/3 animate-pulse rounded bg-paper" />
            <div className="h-28 animate-pulse rounded-xl bg-paper" />
          </div>
        ) : status === "missing" ? (
          <div className="px-6 py-16 text-center">
            <p className="text-base font-medium">Música não encontrada</p>
            <Link to="/" className="mt-3 inline-block text-sm font-medium text-pine hover:underline">
              Voltar à lista
            </Link>
          </div>
        ) : status === "error" ? (
          <p className="px-4 py-10 text-center text-sm text-ink-soft">{error}</p>
        ) : (
          <Lyrics
            letra={song.letra}
            refrao={song.refrao}
            vozesLetra={song.vozesLetra}
            vozesRefrao={song.vozesRefrao}
            letraVozes={song.letraVozes}
            vozesArranjo={song.vozesArranjo}
            cifraLetra={cifraLetraView}
            cifraRefrao={cifraRefraoView}
            cronologica={Boolean(song.cronologica) && showChronological}
            refraoPrimeiro={Boolean(song.refraoPrimeiro)}
            showVoices={activeVoices}
            showChords={showChords && hasChords}
            fontSize={fontSize}
          />
        )}

        {error && status === "ready" ? (
          <p className="px-4 pb-4 text-sm text-danger">{error}</p>
        ) : null}
        {favoriteError ? (
          <p role="alert" className="px-4 pb-4 text-sm text-danger">
            {favoriteError}
          </p>
        ) : null}
        {isCurrentSong && playbackError ? (
          <p role="alert" className="px-4 pb-4 text-sm text-danger">{playbackError}</p>
        ) : null}
      </SongScroll>
      )}

      {projectionStage ? null : <div className="relative shrink-0">
      {canManage && confirmDelete ? (
        <div className="menu-pop shrink-0 border-t border-line bg-card px-4 py-3">
          <p className="text-sm">Apagar esta música do catálogo local?</p>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              className="inline-flex h-9 items-center rounded-full border border-line px-3.5 text-sm hover:bg-paper disabled:opacity-50"
              onClick={() => setConfirmDelete(false)}
              disabled={removing}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="inline-flex h-9 items-center rounded-full bg-ink px-3.5 text-sm text-card disabled:opacity-60"
              onClick={remove}
              disabled={removing}
            >
              {removing ? "Apagando…" : "Apagar"}
            </button>
          </div>
        </div>
      ) : null}

      {song && showChords && hasChords ? (
        <TransposeBar
          cifraLetra={song.cifraLetra}
          cifraRefrao={song.cifraRefrao}
          semitones={transpose}
          selectedKey={selectedKey}
          onChange={(nextSemitones, nextKey = "") => {
            setTranspose(nextSemitones);
            setSelectedKey(nextSemitones === 0 ? "" : nextKey);
          }}
        />
      ) : null}

      {canManage && song ? (
        <div className="flex justify-end border-t border-line bg-card px-3 py-1">
          <div className="inline-flex h-9 items-center rounded-full border border-line bg-card p-0.5">
            <Link
              to={`/musicas/${song.id}/editar`}
              className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              <PencilIcon />
              Editar
            </Link>
            <button
              type="button"
              className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                confirmDelete
                  ? "bg-paper text-ink"
                  : "text-ink-soft hover:bg-danger-soft hover:text-danger"
              }`}
              aria-expanded={confirmDelete}
              onClick={() => setConfirmDelete(true)}
            >
              <TrashIcon />
              Apagar
            </button>
          </div>
        </div>
      ) : null}

      <div className="relative">
      {song && showSettings ? (
        <div
          id="song-settings-menu"
          role="region"
          aria-label="Menu de configuração"
          className="menu-pop absolute inset-x-0 bottom-full z-30 max-h-[70dvh] space-y-3 overflow-y-auto border border-b-0 border-line bg-card px-4 py-3 shadow-lg landscape-mobile:max-h-[48dvh] landscape-mobile:space-y-2 landscape-mobile:py-2"
        >
          {/* Tamanho da letra */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-ink-soft">Tamanho da letra</span>
            <div
              className="inline-flex h-8 items-center rounded-full border border-line bg-paper p-0.5"
              role="group"
              aria-label="Tamanho da letra"
            >
              <button
                type="button"
                className="inline-flex h-7 min-w-9 items-center justify-center rounded-full px-2 text-base font-semibold text-ink hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-35"
                aria-label="Diminuir letra"
                disabled={fontSize <= fontLimits.min}
                onClick={() => changeFont(-2)}
              >
                −
              </button>
              <span aria-hidden className="mx-0.5 h-4 w-px bg-line" />
              <button
                type="button"
                className="inline-flex h-7 min-w-9 items-center justify-center rounded-full px-2 text-base font-semibold text-ink hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-35"
                aria-label="Aumentar letra"
                disabled={fontSize >= fontLimits.max}
                onClick={() => changeFont(2)}
              >
                +
              </button>
            </div>
          </div>

          {/* Vozes */}
          {hasVoices ? (
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-ink-soft">Vozes</span>
              <div
                className="inline-flex h-8 items-center rounded-full border border-line bg-paper p-0.5"
                role="group"
                aria-label="Vozes"
              >
                {[
                  { label: "Letra", on: false },
                  { label: "Vozes", on: true },
                ].map((option) => {
                  const selected = activeVoices === option.on;
                  return (
                    <button
                      key={option.label}
                      type="button"
                      aria-pressed={selected}
                      disabled={lockLyricsToVoices}
                      onClick={() => {
                        setShowChords(false);
                        setTranspose(0);
                        setSelectedKey("");
                        setShowVoices(option.on);
                      }}
                      className={`inline-flex h-7 min-w-14 items-center justify-center rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-50 ${
                        selected ? "bg-pine text-white shadow-sm" : "text-ink hover:bg-card"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

        </div>
      ) : null}

      {song ? (
        <nav
          aria-label="Controles da música"
          data-accent={accent}
          className={`grid shrink-0 grid-cols-2 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]`}
        >
          <button
            type="button"
            className={`${barItem} ${!showChords ? barOn : barOff}`}
            style={!showChords ? { color: activeColor } : undefined}
            aria-pressed={!showChords}
            aria-label={activeVoices ? "Vozes" : "Letra"}
            onClick={() => {
              setShowChords(false);
              setTranspose(0);
              setSelectedKey("");
            }}
          >
            {activeVoices ? <VoicesPartsIcon /> : <LyricIcon />}
            {activeVoices ? "Vozes" : "Letra"}
          </button>

          <button
            type="button"
            className={`${barItem} ${showSettings ? barOn : barOff}`}
            style={showSettings ? { color: activeColor } : undefined}
            aria-pressed={showSettings}
            aria-expanded={showSettings}
            aria-controls="song-settings-menu"
            aria-label="Configuração"
            onClick={() => setShowSettings((current) => !current)}
          >
            <SettingsIcon />
            Configuração
          </button>
        </nav>
      ) : null}
      </div>
      </div>}
    </div>
  );
}

function SongInfoModal({ song, onClose }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="song-info-title"
        className="flex max-h-[min(40rem,100%)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <h2 id="song-info-title" className="min-w-0 truncate text-base font-semibold text-ink">
            Informações da música
          </h2>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="inline-flex h-8 shrink-0 items-center rounded-full border border-line px-3 text-xs font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
          >
            Fechar
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <SongDetailsFull song={song} showHeading={false} />
        </div>
      </div>
    </div>,
    document.body,
  );
}

function LyricIcon() {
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
      <path d="M5 7h14" />
      <path d="M7 12h10" />
      <path d="M6 17h12" />
    </svg>
  );
}

function VoicesPartsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0">
      <circle cx="6.4" cy="6.4" r="2.5" className="fill-voice-men" />
      <path className="fill-voice-men" d="M2.2 18.2v-.4c0-2.4 1.85-4.1 4.2-4.1s4.2 1.7 4.2 4.1v.4z" />
      <circle cx="17.6" cy="6.4" r="2.5" className="fill-voice-women" />
      <path className="fill-voice-women" d="M13.4 18.2v-.4c0-2.4 1.85-4.1 4.2-4.1s4.2 1.7 4.2 4.1v.4z" />
    </svg>
  );
}

function InfoIcon() {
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
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </svg>
  );
}

function SettingsIcon() {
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
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

function ProjectorIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="13" height="9" rx="1.5" />
      <circle cx="8.5" cy="11.5" r="2" />
      <path d="M15 9.5 21 7.5v8L15 13.5" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h16" />
      <path d="M9 7V5h6v2" />
      <path d="M7 7l1 12h8l1-12" />
    </svg>
  );
}
