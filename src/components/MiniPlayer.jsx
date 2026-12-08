import { getCoverUrl } from "@/api/songs.js";
import AlbumCover from "@/components/AlbumCover.jsx";
import { getSongPerformer } from "@/lib/songs.js";

const appLogo = `${import.meta.env.BASE_URL || "/"}logo.jpeg`;

export default function MiniPlayer({ song, isPlaying, currentTime, duration, onPlay, onSeek, playbackError, showArtist, className = "", disabled = false }) {
  const artist = showArtist ? getSongPerformer(song) : "";

  return (
    <section aria-label="Mini player" className={`border-b border-line bg-card px-3 py-2 shadow-md ${className}`}>
      <div className="flex items-center gap-2">
        <AlbumCover
          src={song.capaArquivo ? getCoverUrl(song.capaArquivo) : appLogo}
          title={song.titulo}
          alt={song.capaArquivo ? undefined : "Logo Coletânea de Louvor"}
          className="h-11 w-11 shrink-0 overflow-hidden rounded-lg"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">
            <span className="mr-2 tabular-nums text-ink-soft">
              {String(song.numero ?? "").padStart(3, "0")}
            </span>{" "}
            {song.titulo}
          </p>
          {artist ? <p className="truncate text-xs text-ink-soft">{artist}</p> : null}
        </div>
        <button
          type="button"
          onClick={onPlay}
          disabled={disabled}
          aria-label={disabled ? "Reprodução bloqueada neste horário" : isPlaying ? "Pausar música" : "Reproduzir música"}
          aria-pressed={isPlaying}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pine text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
      </div>
      <input
        type="range"
        min="0"
        max={duration || 0}
        step="0.1"
        value={Math.min(currentTime, duration || 0)}
        onChange={(event) => onSeek(Number(event.target.value))}
        disabled={disabled || !duration}
        aria-label={`Progresso de ${song.titulo}`}
        className="mt-1 h-4 w-full accent-pine disabled:opacity-50"
      />
      {playbackError ? (
        <p role="alert" className="text-xs text-danger">{playbackError}</p>
      ) : null}
    </section>
  );
}

export function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="currentColor">
      <path d="M7 4.8v14.4a.8.8 0 0 0 1.2.7l11-7.2a.8.8 0 0 0 0-1.4l-11-7.2a.8.8 0 0 0-1.2.7Z" />
    </svg>
  );
}

export function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="currentColor">
      <rect x="6" y="4" width="4.5" height="16" rx="1" />
      <rect x="13.5" y="4" width="4.5" height="16" rx="1" />
    </svg>
  );
}
