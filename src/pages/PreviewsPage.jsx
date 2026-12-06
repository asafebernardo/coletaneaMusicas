import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getCoverUrl, useSongCatalog } from "@/api/songs.js";
import AlbumCover from "@/components/AlbumCover.jsx";
import BetaBadge from "@/components/BetaBadge.jsx";
import FavoriteButton from "@/components/FavoriteButton.jsx";
import MiniPlayer, { PauseIcon, PlayIcon } from "@/components/MiniPlayer.jsx";
import { filterSongs, getSongPerformer } from "@/lib/songs.js";
import { formatTime } from "@/lib/formatTime.js";
import { useFavorites } from "@/lib/favorites.js";
import { useCreditsPreference } from "@/lib/creditsPreference.js";
import { useMusicPlayer } from "@/lib/musicPlayer.jsx";
import {
  isStandaloneMode,
  syncOfflineAudio,
  useOfflineAudioStatus,
} from "@/lib/pwa.js";

const appLogo = `${import.meta.env.BASE_URL || "/"}logo.jpeg`;

export default function PreviewsPage() {
  const { state } = useLocation();
  const returnToHome = state?.returnTo === "/";
  const offlineAudio = useOfflineAudioStatus();
  const showOfflineStatus = isStandaloneMode();
  const { songs, status, error } = useSongCatalog();
  const {
    queue,
    currentIndex,
    currentSong: queuedSong,
    isPlaying,
    currentTime,
    duration,
    playbackError,
    initializeQueue,
    playTrack,
    playCurrent,
    playPrevious,
    playNext,
    seek,
  } = useMusicPlayer();
  const { favoriteIds, favoriteError, toggleFavorite } = useFavorites();
  const { visible: showCredits, error: creditsError } = useCreditsPreference();
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showMiniPlayer, setShowMiniPlayer] = useState(false);
  const headerRef = useRef(null);
  const playerRef = useRef(null);
  const searchInputRef = useRef(null);
  const filteredSongs = useMemo(() => filterSongs(songs, query), [songs, query]);
  const previewSongs = useMemo(
    () => filteredSongs.filter((song) => song.audioArquivo),
    [filteredSongs],
  );
  const previewIndexes = useMemo(
    () => new Map(previewSongs.map((song, index) => [song.id, index])),
    [previewSongs],
  );
  const currentSong = useMemo(
    () => songs.find((song) => song.id === queuedSong?.id) || queuedSong,
    [songs, queuedSong],
  );
  const hasPreviews = songs.some((song) => song.audioArquivo);
  const currentArtist = showCredits ? getSongPerformer(currentSong) : "";

  useEffect(() => {
    if (status === "ready") initializeQueue(previewSongs);
  }, [initializeQueue, previewSongs, status]);

  useEffect(() => {
    if (showSearch) searchInputRef.current?.focus();
  }, [showSearch]);

  useEffect(() => {
    const header = headerRef.current;
    const player = playerRef.current;
    const scroller = header?.closest(".overflow-y-auto");
    if (!header || !player || !scroller) {
      setShowMiniPlayer(false);
      return undefined;
    }

    const update = () => {
      setShowMiniPlayer(player.getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom);
    };
    const observer = new ResizeObserver(update);
    observer.observe(player);
    observer.observe(scroller);
    scroller.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      scroller.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [Boolean(currentSong), showSearch]);

  const toggleSearch = () => {
    setShowSearch((current) => {
      const next = !current;
      if (!next) setQuery("");
      return next;
    });
  };

  return (
    <>
      <header ref={headerRef} className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-pine-dark bg-pine px-4 text-white shadow-sm landscape-mobile:h-11">
        <Link
          to={returnToHome ? "/" : "/mais"}
          aria-label={returnToHome ? "Voltar à home" : "Voltar para Mais+"}
          className="-ml-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8"
        >
          <span aria-hidden className="text-xl leading-none">
            ‹
          </span>
        </Link>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <h1 className="min-w-0 truncate text-lg font-semibold leading-tight text-white landscape-mobile:text-base">
            Playlists
          </h1>
          <BetaBadge />
        </div>
        <button
          type="button"
          onClick={toggleSearch}
          aria-expanded={showSearch}
          aria-label={showSearch ? "Fechar pesquisa" : "Pesquisar música"}
          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8 ${
            showSearch
              ? "bg-white text-pine shadow-sm"
              : "text-white/90 hover:bg-white/15 hover:text-white"
          }`}
        >
          <SearchIcon />
        </button>
      </header>

      <main className="min-h-full bg-gradient-to-b from-pine/10 via-card to-card">
      {showOfflineStatus && (offlineAudio.status === "unsupported" || offlineAudio.status === "error") ? (
        <div className="border-b border-line bg-card px-4 py-2 text-sm text-ink-soft" role="alert">
          {offlineAudio.status === "unsupported" &&
            "Este navegador não oferece suporte a prévias offline."}
          {offlineAudio.status === "error" && (
            <>
              Não foi possível baixar todas as prévias. Verifique a conexão e o espaço disponível.{" "}
              <button type="button" className="font-medium text-pine underline" onClick={syncOfflineAudio}>
                Tentar novamente
              </button>
            </>
          )}
        </div>
      ) : null}

      {showSearch ? (
        <div className="drop-in sticky top-14 z-10 border-b border-line bg-card px-4 py-2.5 shadow-sm landscape-mobile:top-11 landscape-mobile:py-1.5">
          <input
            ref={searchInputRef}
            className="h-10 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink placeholder:text-ink-soft outline-none ring-pine focus:ring-2 landscape-mobile:h-9"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setShowSearch(false);
                setQuery("");
              }
            }}
            placeholder="Título ou trecho da letra"
            aria-label="Pesquisar prévias por título ou letra"
            type="search"
          />
        </div>
      ) : null}

      {currentSong && showMiniPlayer ? (
        <div className={`sticky z-20 h-0 ${showSearch ? "top-[calc(7.25rem+1px)] landscape-mobile:top-[calc(5.75rem+1px)]" : "top-14 landscape-mobile:top-11"}`}>
          <MiniPlayer
            song={currentSong}
            isPlaying={isPlaying}
            currentTime={currentTime}
            duration={duration}
            onPlay={playCurrent}
            onSeek={seek}
            playbackError={playbackError}
            showArtist={showCredits}
            className="absolute inset-x-0 top-0"
          />
        </div>
      ) : null}

      {favoriteError ? (
        <p role="alert" className="px-4 py-2 text-sm text-danger">
          {favoriteError}
        </p>
      ) : null}
      {creditsError ? <p role="alert" className="px-4 py-2 text-sm text-danger">{creditsError}</p> : null}

      {currentSong ? (
        <section
          aria-label="Player de música"
          ref={playerRef}
          className="px-4 pb-5 pt-6"
        >
          <div className="relative mx-auto w-full max-w-[240px] overflow-hidden rounded-2xl shadow-lg">
            <AlbumCover
              src={currentSong.capaArquivo ? getCoverUrl(currentSong.capaArquivo) : appLogo}
              title={currentSong.titulo}
              alt={currentSong.capaArquivo ? undefined : "Logo Coletânea de Louvor"}
              className="w-full"
            />
            <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-8 text-center text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-white">
              {isPlaying ? "Tocando agora" : "Player"}
            </p>
          </div>
          <div className="mt-4 text-center">
            <p className="mt-1 text-xs font-medium tabular-nums text-ink-soft">
              {String(currentSong.numero ?? "").padStart(3, "0")}
            </p>
            <h2 className="mt-1 truncate text-lg font-semibold text-ink">
              {currentSong.titulo}
            </h2>
            {currentArtist ? (
              <p className="mt-0.5 truncate text-sm text-ink-soft">
                {currentArtist}
              </p>
            ) : null}
            {currentSong.album ? (
              <p className="truncate text-xs text-ink-soft">{currentSong.album}</p>
            ) : null}
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-ink-soft">
            <span className="w-9 shrink-0 text-right font-mono tabular-nums">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min="0"
              max={duration || 0}
              step="0.1"
              value={Math.min(currentTime, duration || 0)}
              onChange={(event) => seek(Number(event.target.value))}
              disabled={!duration}
              aria-label={`Linha do tempo de ${currentSong.titulo}`}
              className="h-5 min-w-0 flex-1 accent-pine disabled:opacity-50"
            />
            <span className="w-9 shrink-0 font-mono tabular-nums">
              {formatTime(duration)}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={playPrevious}
              disabled={currentIndex <= 0}
              aria-label="Música anterior"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-paper hover:text-ink disabled:opacity-35"
            >
              <PreviousIcon />
            </button>
            <button
              type="button"
              onClick={playCurrent}
              aria-label={isPlaying ? "Pausar música" : "Reproduzir música"}
              aria-pressed={isPlaying}
              className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-pine text-white shadow-md hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2"
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>
            <button
              type="button"
              onClick={playNext}
              disabled={currentIndex < 0 || currentIndex >= queue.length - 1}
              aria-label="Próxima música"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-paper hover:text-ink disabled:opacity-35"
            >
              <NextIcon />
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-ink-soft">
            {currentIndex >= 0 ? `${currentIndex + 1} de ${queue.length}` : ""}
          </p>
          {playbackError ? (
            <p role="alert" className="mt-2 text-center text-sm text-danger">
              {playbackError}
            </p>
          ) : null}
        </section>
      ) : (
        <div className="px-6 py-8 text-center">
          <AlbumCover
            src={appLogo}
            title="Playlists"
            alt="Logo Coletânea de Louvor"
            className="mx-auto w-36 overflow-hidden rounded-2xl"
          />
          <p className="mt-4 text-sm text-ink-soft">
            {hasPreviews
              ? "Escolha uma música com prévia na lista para começar a ouvir."
              : "Nenhuma prévia disponível para ouvir."}
          </p>
        </div>
      )}

      <section
        aria-label="Lista de músicas"
        className="border-t border-line/70"
      >
        <div className="flex items-center justify-between border-b border-line/70 px-4 py-3">
          <h2 className="text-sm font-semibold text-ink">Músicas</h2>
          <span className="text-xs text-ink-soft">{filteredSongs.length} músicas</span>
        </div>
        {status === "loading" ? (
          <div className="space-y-2 p-4" aria-hidden>
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="h-14 animate-pulse rounded-xl bg-paper" />
            ))}
          </div>
        ) : status === "error" ? (
          <p className="px-4 py-10 text-center text-sm text-ink-soft">{error}</p>
        ) : filteredSongs.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-base font-medium">
              {songs.length ? "Nenhum resultado" : "Nenhuma música disponível"}
            </p>
            <p className="mx-auto mt-1 max-w-xs text-sm text-ink-soft">
              {songs.length
                ? "Tente outro título ou trecho da letra."
                : "As músicas aparecerão aqui quando forem cadastradas."}
            </p>
          </div>
        ) : (
          <ul>
            {filteredSongs.map((song) => {
              const previewIndex = previewIndexes.get(song.id);
              const pending = previewIndex === undefined;
              const active = currentSong?.id === song.id;
              const isFavorite = favoriteIds.includes(Number(song.id));
              const artist = showCredits ? getSongPerformer(song) : "";
              return (
                <li key={song.id} className="border-b border-line/80 px-4 py-2.5 last:border-b-0">
                  <div className="flex min-h-11 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => playTrack(previewSongs, previewIndex)}
                      disabled={pending}
                      aria-label={pending
                        ? `Prévia pendente para ${song.titulo}`
                        : `${active && isPlaying ? "Pausar" : "Reproduzir"} ${song.titulo}`}
                      aria-pressed={pending ? undefined : active && isPlaying}
                      className="flex min-w-0 flex-1 items-stretch gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed"
                    >
                      <span className="flex w-[3ch] shrink-0 items-center justify-end text-sm font-medium tabular-nums">
                        {String(song.numero).padStart(3, "0")}
                      </span>
                      <span aria-hidden className="w-px shrink-0 self-stretch bg-ink-soft/35" />
                      <AlbumCover
                        src={song.capaArquivo ? getCoverUrl(song.capaArquivo) : appLogo}
                        title={song.titulo}
                        alt={song.capaArquivo ? undefined : "Logo Coletânea de Louvor"}
                        loading="lazy"
                        className="h-11 w-11 shrink-0 self-center overflow-hidden rounded-lg"
                      />
                      <span className="flex min-w-0 flex-1 flex-col justify-center py-1">
                        <span className={`truncate text-[0.9375rem] font-medium ${pending ? "text-ink-soft" : active ? "text-pine" : ""}`}>
                          {song.titulo}
                        </span>
                        {artist || song.album ? (
                          <span className="truncate text-xs text-ink-soft">
                            {[artist, song.album].filter(Boolean).join(" · ")}
                          </span>
                        ) : null}
                        {pending ? (
                          <span className="text-xs font-medium text-ink-soft">Prévia pendente</span>
                        ) : null}
                      </span>
                    </button>
                    <FavoriteButton
                      favorite={isFavorite}
                      onToggle={() => toggleFavorite(song.id)}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      </main>
    </>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.8-3.8" />
    </svg>
  );
}

function PreviousIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 5v14" />
      <path d="m19 5-10 7 10 7V5Z" />
    </svg>
  );
}

function NextIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 5v14" />
      <path d="m5 5 10 7-10 7V5Z" />
    </svg>
  );
}
