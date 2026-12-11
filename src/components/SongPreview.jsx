import { useEffect, useRef } from "react";
import { getAudioUrl } from "@/api/songs.js";
import { formatTime } from "@/lib/formatTime.js";
import { useMusicPlayer } from "@/lib/musicPlayer.jsx";
import { useServiceThemes } from "@/lib/serviceThemes.js";

export function SongPreviewToggle({ song, surface = "pine" }) {
  const { timelineSongId, setTimelineSongId } = useMusicPlayer();
  const { blockPlayback } = useServiceThemes();
  const hasAudio = Boolean(getAudioUrl(song?.audioArquivo));
  const showTimeline = Boolean(song && timelineSongId === song.id && !blockPlayback);

  useEffect(() => {
    if (blockPlayback && song && timelineSongId === song.id) setTimelineSongId(null);
  }, [blockPlayback, setTimelineSongId, song, timelineSongId]);

  return (
    <button
      type="button"
      onClick={() => setTimelineSongId(showTimeline ? null : song.id)}
      disabled={!hasAudio || blockPlayback}
      aria-expanded={showTimeline}
      aria-label={blockPlayback
        ? "Prévia bloqueada neste horário"
        : hasAudio
          ? showTimeline ? "Ocultar player de áudio" : "Abrir player de áudio"
          : "Demonstração de áudio indisponível"}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 landscape-mobile:h-8 landscape-mobile:w-8 ${
        surface === "paper"
          ? "focus-visible:ring-pine"
          : "focus-visible:ring-white"
      } ${
        !hasAudio || blockPlayback
          ? surface === "paper"
            ? "cursor-not-allowed text-ink-soft/40"
            : "cursor-not-allowed text-white/35"
          : showTimeline
            ? surface === "paper"
              ? "bg-card text-ink shadow-sm"
              : "bg-white text-pine shadow-sm"
            : surface === "paper"
              ? "text-ink-soft hover:bg-card hover:text-ink"
              : "text-white/90 hover:bg-white/15 hover:text-white"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className="h-5 w-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    </button>
  );
}

export default function SongPreview({ song }) {
  const { currentSong, isPlaying: playerIsPlaying, currentTime, duration, timelineSongId, playSong, seek } = useMusicPlayer();
  const { blockPlayback } = useServiceThemes();
  const timelineRef = useRef(null);
  const seekingRef = useRef(false);
  const isCurrentSong = Boolean(song && currentSong?.id === song.id);
  const isPlaying = isCurrentSong && playerIsPlaying;
  const showTimeline = Boolean(song && timelineSongId === song.id && !blockPlayback);
  const audioTime = isCurrentSong ? currentTime : 0;
  const audioDuration = isCurrentSong ? duration : 0;
  const progressPercent =
    audioDuration > 0 ? Math.min(100, Math.max(0, (audioTime / audioDuration) * 100)) : 0;

  const seekToClientX = (clientX) => {
    const bar = timelineRef.current;
    if (!bar || !bar.clientWidth || !audioDuration) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    seek(ratio * audioDuration);
  };

  const handleTimelinePointerDown = (event) => {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    seekingRef.current = true;
    seekToClientX(event.clientX);
  };

  const handleTimelinePointerMove = (event) => {
    if (!seekingRef.current) return;
    seekToClientX(event.clientX);
  };

  const handleTimelinePointerUp = (event) => {
    if (!seekingRef.current) return;
    seekingRef.current = false;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleTimelineKeyDown = (event) => {
    if (!audioDuration) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      seek(Math.min(audioDuration, audioTime + 5));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      seek(Math.max(0, audioTime - 5));
    }
  };

  if (!getAudioUrl(song?.audioArquivo)) return null;

  return (
    <div
      aria-hidden={!showTimeline}
      className={`grid shrink-0 transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
        showTimeline ? "grid-rows-[1fr]" : "pointer-events-none grid-rows-[0fr]"
      }`}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="flex items-center gap-3 border-b border-line bg-card px-3 py-2 landscape-mobile:py-1.5">
          <button
            type="button"
            onClick={() => playSong(song)}
            disabled={!showTimeline || blockPlayback}
            aria-pressed={isPlaying}
            aria-label={isPlaying ? "Pausar música" : "Reproduzir música"}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pine text-white shadow-sm transition-colors hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
          >
            {isPlaying ? (
              <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5 shrink-0" fill="currentColor">
                <rect x="6" y="6" width="12" height="12" rx="1.8" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 shrink-0" fill="currentColor">
                <polygon points="8,5.5 18.5,12 8,18.5" />
              </svg>
            )}
          </button>

          <div
            ref={timelineRef}
            role="slider"
            tabIndex={showTimeline ? 0 : -1}
            aria-label="Linha do tempo da música"
            aria-valuemin={0}
            aria-valuemax={Math.round(audioDuration || 0)}
            aria-valuenow={Math.round(audioTime || 0)}
            aria-disabled={!audioDuration}
            onPointerDown={handleTimelinePointerDown}
            onPointerMove={handleTimelinePointerMove}
            onPointerUp={handleTimelinePointerUp}
            onPointerCancel={handleTimelinePointerUp}
            onKeyDown={handleTimelineKeyDown}
            className="group relative flex h-6 min-w-0 flex-1 cursor-pointer touch-none select-none items-center focus-visible:outline-none"
          >
            <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-line transition-[height] group-hover:h-3 group-active:h-3">
              <div
                className="h-full rounded-full bg-pine"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
          <span className="shrink-0 text-xs tabular-nums text-ink-soft" aria-label={`Tempo: ${formatTime(audioTime)} de ${formatTime(audioDuration)}`}>
            {formatTime(audioTime)} / {formatTime(audioDuration)}
          </span>
        </div>
      </div>
    </div>
  );
}
