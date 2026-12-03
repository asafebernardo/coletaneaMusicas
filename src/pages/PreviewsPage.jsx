import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getCoverUrl, useSongCatalog } from "@/api/songs.js";
import AlbumCover from "@/components/AlbumCover.jsx";
import BetaBadge from "@/components/BetaBadge.jsx";
import { filterSongs } from "@/lib/songs.js";
import { useFavorites } from "@/lib/favorites.js";
import { useMusicPlayer } from "@/lib/musicPlayer.jsx";
import {
  isStandaloneMode,
  syncOfflineAudio,
  useOfflineAudioStatus,
} from "@/lib/pwa.js";

export default function PreviewsPage() {
  const offlineAudio = useOfflineAudioStatus();
  const showOfflineStatus = isStandaloneMode();
  const { songs, status, error } = useSongCatalog();
  const {
    queue,
    currentIndex,
    currentSong,
    isPlaying,
    currentTime,
    duration,
    playbackError,
    continueInBackground,
    initializeQueue,
    playTrack,
    playCurrent,
    playPrevious,
    playNext,
    seek,
    setContinueInBackground,
  } = useMusicPlayer();
  const { favoriteIds, favoriteError, toggleFavorite } = useFavorites();
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [openMenuSongId, setOpenMenuSongId] = useState(null);
  const searchInputRef = useRef(null);
  const menuContainerRef = useRef(null);
  const previewSongs = useMemo(
    () => filterSongs(songs, query).filter((song) => song.audioArquivo),
    [songs, query],
  );
  const hasPreviews = songs.some((song) => song.audioArquivo);

  useEffect(() => {
    if (status === "ready") initializeQueue(previewSongs);
  }, [initializeQueue, previewSongs, status]);

  useEffect(() => {
    if (showSearch) searchInputRef.current?.focus();
  }, [showSearch]);

  useEffect(() => {
    if (openMenuSongId == null) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!menuContainerRef.current?.contains(event.target)) setOpenMenuSongId(null);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpenMenuSongId(null);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openMenuSongId]);

  const toggleSearch = () => {
    setShowSearch((current) => {
      const next = !current;
      if (!next) setQuery("");
      return next;
    });
  };

  return (
    <>
      <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-pine-dark bg-pine px-4 text-white shadow-sm landscape-mobile:h-11">
        <Link
          to="/mais"
          aria-label="Voltar para Mais+"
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
      {showOfflineStatus ? (
        <div className="border-b border-line bg-card px-4 py-2 text-sm text-ink-soft" role="status">
          {offlineAudio.status === "starting" && "Preparando prévias para uso offline..."}
          {offlineAudio.status === "downloading" &&
            `Preparando prévias para uso offline: ${offlineAudio.completed} de ${offlineAudio.total}.`}
          {offlineAudio.status === "ready" &&
            `${offlineAudio.completed} prévia(s) disponível(is) offline neste dispositivo.`}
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

      {favoriteError ? (
        <p role="alert" className="px-4 py-2 text-sm text-danger">
          {favoriteError}
        </p>
      ) : null}

      {currentSong ? (
        <section
          aria-label="Player de música"
          className="px-4 pb-5 pt-6"
        >
          <div className="relative mx-auto w-full max-w-[240px] overflow-hidden rounded-2xl shadow-lg">
            <AlbumCover
              src={currentSong.capaArquivo ? getCoverUrl(currentSong.capaArquivo) : ""}
              title={currentSong.titulo}
              className="w-full"
            />
            <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-8 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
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
            {currentSong.interprete || currentSong.compositor ? (
              <p className="mt-0.5 truncate text-sm text-ink-soft">
                {currentSong.interprete || currentSong.compositor}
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
              role="switch"
              aria-checked={continueInBackground}
              aria-label={`Áudio em segundo plano ${continueInBackground ? "ativado" : "desativado"}`}
              title={`Áudio em segundo plano ${continueInBackground ? "ativado" : "desativado"}`}
              onClick={() => setContinueInBackground(!continueInBackground)}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                continueInBackground
                  ? "bg-pine/10 text-pine"
                  : "text-ink-soft hover:bg-paper hover:text-ink"
              }`}
            >
              <BackgroundAudioIcon />
            </button>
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
            <Link
              to={`/musicas/${currentSong.id}/info`}
              state={{ returnTo: "/previsualizacao" }}
              aria-label={`Informações de ${currentSong.titulo}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-paper hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              <InfoIcon />
            </Link>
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
            title="Playlists"
            className="mx-auto w-36 overflow-hidden rounded-2xl"
          />
          <p className="mt-4 text-sm text-ink-soft">
            Escolha uma música na lista para começar a ouvir.
          </p>
        </div>
      )}

      <section
        ref={menuContainerRef}
        aria-label="Lista de músicas"
        className="border-t border-line/70"
      >
        <div className="flex items-center justify-between border-b border-line/70 px-4 py-3">
          <h2 className="text-sm font-semibold text-ink">Músicas para ouvir</h2>
          <span className="text-xs text-ink-soft">{previewSongs.length} músicas</span>
        </div>
        {status === "loading" ? (
          <div className="space-y-2 p-4" aria-hidden>
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="h-14 animate-pulse rounded-xl bg-paper" />
            ))}
          </div>
        ) : status === "error" ? (
          <p className="px-4 py-10 text-center text-sm text-ink-soft">{error}</p>
        ) : previewSongs.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-base font-medium">
              {hasPreviews ? "Nenhum resultado" : "Nenhuma prévia disponível"}
            </p>
            <p className="mx-auto mt-1 max-w-xs text-sm text-ink-soft">
              {hasPreviews
                ? "Tente outro título ou trecho da letra."
                : "As músicas com áudio aparecerão aqui."}
            </p>
          </div>
        ) : (
          <ul>
            {previewSongs.map((song, index) => {
              const active = currentSong?.id === song.id;
              const isFavorite = favoriteIds.includes(Number(song.id));
              const menuOpen = openMenuSongId === song.id;
              const menuId = `playlist-song-menu-${song.id}`;
              return (
                <li key={song.id} className="border-b border-line/80 px-4 py-2.5 last:border-b-0">
                  <div className="flex min-h-11 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenuSongId(null);
                        playTrack(previewSongs, index);
                      }}
                      aria-label={`${active && isPlaying ? "Pausar" : "Reproduzir"} ${song.titulo}`}
                      aria-pressed={active && isPlaying}
                      className="flex min-w-0 flex-1 items-stretch gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                    >
                      <span className="flex w-[3ch] shrink-0 items-center justify-end text-sm font-medium tabular-nums">
                        {String(song.numero).padStart(3, "0")}
                      </span>
                      <span aria-hidden className="w-px shrink-0 self-stretch bg-ink-soft/35" />
                      <span className="flex min-w-0 flex-1 flex-col justify-center py-1">
                        <span className={`truncate text-[15px] font-medium ${active ? "text-pine" : ""}`}>
                          {song.titulo}
                        </span>
                        {song.interprete || song.album ? (
                          <span className="truncate text-xs text-ink-soft">
                            {[song.interprete, song.album].filter(Boolean).join(" · ")}
                          </span>
                        ) : null}
                      </span>
                    </button>
                    <div className="relative">
                      <button
                        type="button"
                        aria-label={`Mais opções para ${song.titulo}`}
                        aria-haspopup="menu"
                        aria-expanded={menuOpen}
                        aria-controls={menuOpen ? menuId : undefined}
                        onClick={() => setOpenMenuSongId(menuOpen ? null : song.id)}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-paper hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                      >
                        <MoreVerticalIcon />
                      </button>
                      {menuOpen ? (
                        <div
                          id={menuId}
                          role="menu"
                          className="absolute right-0 top-full z-30 mt-1 min-w-52 overflow-hidden rounded-xl border border-line bg-card py-1 shadow-xl"
                        >
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              toggleFavorite(song.id);
                              setOpenMenuSongId(null);
                            }}
                            className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm text-ink hover:bg-paper focus-visible:outline-none focus-visible:bg-paper"
                          >
                            <FavoriteIcon favorite={isFavorite} />
                            {isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            disabled
                            aria-label={`Baixar ${song.titulo} — em breve`}
                            title="Em breve"
                            className="flex w-full cursor-not-allowed items-center gap-3 px-3 py-2.5 text-left text-sm text-ink-soft opacity-60"
                          >
                            <DownloadIcon />
                            <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                              <span>Baixar</span>
                              <span className="text-xs">Em breve</span>
                            </span>
                          </button>
                          <Link
                            to={`/musicas/${song.id}/info`}
                            state={{ returnTo: "/previsualizacao" }}
                            role="menuitem"
                            onClick={() => setOpenMenuSongId(null)}
                            className="flex items-center gap-3 px-3 py-2.5 text-sm text-ink hover:bg-paper focus-visible:outline-none focus-visible:bg-paper"
                          >
                            <InfoIcon />
                            Informações da música
                          </Link>
                        </div>
                      ) : null}
                    </div>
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

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="currentColor">
      <path d="M7 4.8v14.4a.8.8 0 0 0 1.2.7l11-7.2a.8.8 0 0 0 0-1.4l-11-7.2a.8.8 0 0 0-1.2.7Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="currentColor">
      <rect x="6" y="4" width="4.5" height="16" rx="1" />
      <rect x="13.5" y="4" width="4.5" height="16" rx="1" />
    </svg>
  );
}

function MoreVerticalIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="currentColor">
      <circle cx="12" cy="5" r="1.7" />
      <circle cx="12" cy="12" r="1.7" />
      <circle cx="12" cy="19" r="1.7" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 20h14" />
    </svg>
  );
}

function BackgroundAudioIcon() {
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
      <path d="M3 14v-2a9 9 0 0 1 18 0v2" />
      <rect x="3" y="12" width="4" height="7" rx="2" />
      <rect x="17" y="12" width="4" height="7" rx="2" />
      <path d="M12 17v2a2 2 0 0 0 2 2h1" />
      <circle cx="16.5" cy="21" r="1" />
    </svg>
  );
}

function FavoriteIcon({ favorite }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-4 w-4 shrink-0"
      fill={favorite ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3.5 2.64 5.35 5.91.86-4.28 4.17 1.01 5.89L12 16.99l-5.28 2.78 1.01-5.89-4.28-4.17 5.91-.86L12 3.5Z" />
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
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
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
