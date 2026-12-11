import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { getSong, messageForSongError, useSongCatalog } from "@/api/songs.js";
import FavoriteButton from "@/components/FavoriteButton.jsx";
import Lyrics from "@/components/Lyrics.jsx";
import MarqueeText from "@/components/MarqueeText.jsx";
import SongPreview, { SongPreviewToggle } from "@/components/SongPreview.jsx";
import SongProjection from "@/components/SongProjection.jsx";
import ThemeBackground from "@/components/ThemeBackground.jsx";
import { useActiveVisualTheme } from "@/lib/appThemes.js";
import { isBuiltInCommunity, useActiveCommunity } from "@/lib/communities.js";
import { useI18n } from "@/lib/i18n.js";
import TransposeBar from "@/components/TransposeBar.jsx";
import {
  detectSongKey,
  songHasChords,
  transposeChordLines,
  transposeKeyLabel,
} from "@/lib/chords.js";
import {
  fontLimits,
  canManageSongs,
  getSongLyricAuthor,
  readDefaultSongView,
  readFontSize,
  readShowChronological,
  writeFontSize,
} from "@/lib/songs.js";
import { useFavorites } from "@/lib/favorites.js";
import { useMusicPlayer } from "@/lib/musicPlayer.jsx";
import { serviceThemeSchedule, songAllowedInService, useServiceThemes } from "@/lib/serviceThemes.js";
import { slideBackgroundFor } from "@/lib/slideBackgrounds.js";
import { songHasVoices } from "@/lib/voices.js";

export default function SongPage({ songId, projectionStage = false }) {
  const { t } = useI18n();
  const community = useActiveCommunity();
  const shellSubtitle = isBuiltInCommunity(community) ? t("Repertório") : community.nome;
  const { id: routeId } = useParams();
  const id = songId != null ? String(songId) : routeId;
  const location = useLocation();
  const navigate = useNavigate();
  const returnPath = location.state?.categoryReturn;
  const categoryReturn = typeof returnPath === "string" &&
    (returnPath.startsWith("/categories/") || ["/catalog/lyrics", "/catalog/voices"].includes(returnPath))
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
  const [transpose, setTranspose] = useState(0);
  const [selectedKey, setSelectedKey] = useState("");
  const [leaving, setLeaving] = useState(false);
  const [songMenuOpen, setSongMenuOpen] = useState(false);
  const visualTheme = useActiveVisualTheme();
  const presentRef = useRef(null);
  const songMenuRef = useRef(null);
  const { songs } = useSongCatalog();
  const canManage = canManageSongs();
  const serviceWindow = useServiceThemes();
  const songBlocked = Boolean(song) && !songAllowedInService(serviceWindow, song.id);
  const originalAuthor = String(song?.autor ?? "").trim();
  const { favoriteIds, favoriteError, toggleFavorite } = useFavorites();
  const { currentSong, playbackError } = useMusicPlayer();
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

  useEffect(() => {
    if (!songMenuOpen) return undefined;
    const onPointer = (event) => {
      if (!songMenuRef.current?.contains(event.target)) setSongMenuOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setSongMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [songMenuOpen]);

  const changeFont = (delta) => {
    setFontSize((current) => {
      const next = Math.min(fontLimits.max, Math.max(fontLimits.min, current + delta));
      writeFontSize(next);
      return next;
    });
  };

  const headerIcon = `inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 landscape-mobile:h-8 landscape-mobile:w-8 ${
    projectionStage
      ? "text-ink-soft hover:bg-card hover:text-ink focus-visible:ring-pine"
      : "text-white/90 hover:bg-white/15 hover:text-white focus-visible:ring-white"
  }`;

  return (
    <div
      className={`${leaving ? "song-leave" : "song-enter"} relative flex h-full min-h-0 flex-1 flex-col overflow-hidden`}
    >
      <header
        style={!projectionStage && visualTheme ? { backgroundColor: visualTheme.headerBgColor, borderColor: visualTheme.headerBgColor } : undefined}
        className={projectionStage
        ? "relative z-20 flex shrink-0 items-center gap-3 border-b border-line bg-paper pl-2 pr-3"
        : "relative z-20 flex min-h-14 shrink-0 items-center border-b border-pine-dark bg-pine px-2 text-white shadow-sm landscape-mobile:min-h-11"}>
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
            aria-label={t("Voltar à lista")}
          >
            <span aria-hidden className="text-xl leading-none">
              ‹
            </span>
          </Link>
          <div className="min-w-0 flex-1 px-1">
            {song && projectionStage ? (
              <h1 className="flex min-h-6 min-w-0 items-stretch gap-3 text-ink">
                <span className="flex w-[3ch] shrink-0 items-center justify-end text-base font-semibold tabular-nums leading-tight">
                  {String(song.numero).padStart(3, "0")}
                </span>
                <span aria-hidden className="w-px shrink-0 self-stretch bg-line" />
                <span className="flex min-w-0 flex-1 flex-col justify-center">
                  <MarqueeText text={song.titulo} className="text-base font-semibold leading-tight" />
                  {getSongLyricAuthor(song) || (originalAuthor && song.ano) ? (
                    <span className="mt-0.5 truncate text-[0.625rem] leading-tight text-ink-soft">
                      {[getSongLyricAuthor(song), originalAuthor ? song.ano : ""].filter(Boolean).join(" · ")}
                    </span>
                  ) : null}
                </span>
              </h1>
            ) : song ? (
              <p className="text-base font-semibold tabular-nums leading-tight text-white">
                {String(song.numero).padStart(3, "0")}
              </p>
            ) : (
              <div className="min-w-0">
                <p className={`truncate text-sm font-medium leading-tight ${projectionStage ? "text-ink" : "text-white"}`}>Cantavi</p>
                <p className={`truncate text-[0.6875rem] leading-tight ${projectionStage ? "text-ink/70" : "text-white/80"}`}>{shellSubtitle}</p>
              </div>
            )}
          </div>
          {projectionStage && song && !songBlocked ? (
            <button
              type="button"
              onClick={() => presentRef.current?.()}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-pine px-3 text-xs font-semibold text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              <ProjectorIcon />
              Apresentar
            </button>
          ) : null}
          {songBlocked ? null : <SongPreviewToggle song={song} surface={projectionStage ? "paper" : "pine"} />}
          {song ? (
            <FavoriteButton
              variant="header"
              surface={projectionStage ? "paper" : "pine"}
              favorite={isFavorite}
              onToggle={() => toggleFavorite(song.id)}
            />
          ) : null}
          {song ? (
            <div className="relative" ref={songMenuRef}>
              <button
                type="button"
                className={headerIcon}
                aria-label={t("Mais opções")}
                aria-expanded={songMenuOpen}
                aria-haspopup="menu"
                onClick={() => setSongMenuOpen((current) => !current)}
              >
                <MoreIcon />
              </button>
              {songMenuOpen ? (
                <div role="menu" className="menu-pop absolute right-0 top-full z-30 mt-1 w-52 rounded-2xl border border-line bg-card p-1.5 text-ink shadow-lg">
                  {originalAuthor ? (
                    <Link
                      to={`/songs/${song.id}/info`}
                      state={{ categoryReturn, viewMode: requestedView }}
                      role="menuitem"
                      className="flex h-10 w-full items-center gap-2.5 rounded-xl px-2.5 text-sm hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                      aria-label={t("Dados da música")}
                      onClick={() => setSongMenuOpen(false)}
                    >
                      <InfoIcon />
                      {t("Dados da música")}
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    role="menuitem"
                    className="flex h-10 w-full items-center gap-2.5 rounded-xl px-2.5 text-sm hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label={t("Aumentar letra")}
                    disabled={fontSize >= fontLimits.max}
                    onClick={() => changeFont(2)}
                  >
                    <FontLargerIcon />
                    {t("Aumentar letra")}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="flex h-10 w-full items-center gap-2.5 rounded-xl px-2.5 text-sm hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label={t("Diminuir letra")}
                    disabled={fontSize <= fontLimits.min}
                    onClick={() => changeFont(-2)}
                  >
                    <FontSmallerIcon />
                    {t("Diminuir letra")}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className={`flex h-10 w-full items-center gap-2.5 rounded-xl px-2.5 text-sm hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-40 ${activeVoices ? "text-pine" : ""}`}
                    aria-pressed={activeVoices}
                    aria-label={hasVoices ? t("Alternar letra e vozes") : t("Vozes indisponíveis")}
                    disabled={!hasVoices || lockLyricsToVoices}
                    onClick={() => {
                      setShowChords(false);
                      setTranspose(0);
                      setSelectedKey("");
                      setShowVoices((current) => !current);
                    }}
                  >
                    <VoicesIcon />
                    {hasVoices ? t("Vozes") : t("Vozes indisponíveis")}
                  </button>
                  {canManage ? serviceWindow.themes.map((theme) => {
                    const included = theme.songIds.includes(Number(song.id));
                    const action = included ? t("Remover do tema") : t("Adicionar ao tema");
                    const schedule = serviceThemeSchedule(theme);
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        role="menuitem"
                        className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-sm hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                        aria-label={`${action}, ${schedule}`}
                        title={`${action}, ${schedule}`}
                        onClick={() => serviceWindow.save({
                          ...theme,
                          songIds: included
                            ? theme.songIds.filter((id) => id !== Number(song.id))
                            : [...theme.songIds, Number(song.id)],
                        })}
                      >
                        <ThemeSongIcon included={included} />
                        <span className="min-w-0 flex-1 text-left">
                          <span className="block truncate">{action}</span>
                          <span className="block truncate text-xs text-ink-soft">{schedule}</span>
                        </span>
                      </button>
                    );
                  }) : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </header>

      {songBlocked ? null : <SongPreview song={song} />}

      {projectionStage && status === "ready" && song ? (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-3">
          <SongProjection
            key={`${song.id}-${activeVoices ? "vozes" : "letra"}`}
            readOnly
            presentRef={presentRef}
            backgroundFile={slideBackgroundFor(song.id)?.file || ""}
            backgroundCredit={slideBackgroundFor(song.id)?.photographer || ""}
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
      <ThemeBackground>
        {status === "loading" ? (
          <div className="space-y-3 p-5" aria-hidden>
            <div className="h-4 w-2/3 animate-pulse rounded bg-paper" />
            <div className="h-28 animate-pulse rounded-xl bg-paper" />
          </div>
        ) : status === "missing" ? (
          <div className="px-6 py-16 text-center">
            <p className="text-base font-medium">{t("Música não encontrada")}</p>
            <Link to="/" className="mt-3 inline-block text-sm font-medium text-pine hover:underline">
              {t("Voltar à lista")}
            </Link>
          </div>
        ) : status === "error" ? (
          <p className="px-4 py-10 text-center text-sm text-ink-soft">{t(error)}</p>
        ) : songBlocked ? (
          <div className="px-6 py-16 text-center">
            <p className="text-base font-medium">{t("Música indisponível neste horário")}</p>
            <p className="mx-auto mt-2 max-w-xs text-sm text-ink-soft">
              {t("Ela volta a aparecer quando o tema terminar.")}
            </p>
          </div>
        ) : (
          <Lyrics
            titulo={song.titulo}
            autor={getSongLyricAuthor(song)}
            ano={originalAuthor ? song.ano : ""}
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
      </ThemeBackground>
      )}

      {projectionStage ? null : <div className="relative shrink-0">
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
      </div>}

    </div>
  );
}

function ProjectorIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="11" rx="1.5" />
      <path d="M12 15v3.5" />
      <path d="M8 18.5h8" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="currentColor">
      <circle cx="12" cy="5" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="12" cy="19" r="1.6" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </svg>
  );
}

function FontSmallerIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 19 9.5 6h1L15 19" />
      <path d="M6.8 15h6.4" />
      <path d="M18 16h4" />
    </svg>
  );
}

function FontLargerIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19 9.2 5h1.1L15.5 19" />
      <path d="M6.2 14.5h7.1" />
      <path d="M18 10v8" />
      <path d="M14 14h8" />
    </svg>
  );
}

function ThemeSongIcon({ included }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      {included ? <path d="m8 12 2.5 2.5L16 9" /> : <path d="M12 8v8M8 12h8" />}
    </svg>
  );
}

function VoicesIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="8" r="2.2" />
      <circle cx="16" cy="9" r="1.8" />
      <path d="M4.5 18.2v-.3c0-2.2 1.8-3.7 4.5-3.7s4.5 1.5 4.5 3.7v.3" />
      <path d="M14 14.4c1.5-.5 3.2.2 3.8 1.5.4.9.5 1.6.5 2.3v.3" />
    </svg>
  );
}
