import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { matchPath, useLocation } from "react-router-dom";
import { getAudioUrl, getCoverUrl } from "@/api/songs.js";
import {
  shouldPauseBackgroundPlayback,
  shouldPauseOnNavigation,
} from "@/lib/backgroundPlayback.js";
import { getSongPerformer } from "@/lib/songs.js";

const MusicPlayerContext = createContext(null);

export function MusicPlayerProvider({ children }) {
  const { pathname } = useLocation();
  const audioRef = useRef(null);
  const previousPathnameRef = useRef(pathname);
  const queueRef = useRef([]);
  const indexRef = useRef(-1);
  const loadedSongIdRef = useRef(null);
  const songQueueRef = useRef(false);
  const autoAdvanceRef = useRef(false);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackError, setPlaybackError] = useState("");
  const [timelineSongId, setTimelineSongId] = useState(null);
  const currentSong = queue[currentIndex] || null;

  const updateQueue = useCallback((songs, index) => {
    queueRef.current = songs;
    indexRef.current = index;
    setQueue(songs);
    setCurrentIndex(index);
  }, []);

  const startTrack = useCallback((songs, index) => {
    const song = songs[index];
    const audio = audioRef.current;
    if (!song || !audio) return;

    if (navigator.audioSession) navigator.audioSession.type = "playback";
    updateQueue(songs, index);
    loadedSongIdRef.current = song.id;
    if (navigator.mediaSession && typeof window.MediaMetadata === "function") {
      const base = import.meta.env.BASE_URL || "/";
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: song.titulo,
        artist: getSongPerformer(song),
        album: song.album || "",
        artwork: [{ src: song.capaArquivo ? getCoverUrl(song.capaArquivo) : `${base}icon-512.png` }],
      });
    }
    setPlaybackError("");
    setCurrentTime(0);
    setDuration(0);
    audio.pause();
    audio.src = getAudioUrl(song.audioArquivo);
    audio.load();
    audio.play().catch((error) => {
      if (error?.name === "AbortError") return;
      setPlaybackError("Não foi possível reproduzir esta música.");
      setIsPlaying(false);
    });
  }, [updateQueue]);

  const initializeQueue = useCallback((songs) => {
    if (!songs.length) return;
    if (!queueRef.current.length) {
      updateQueue(songs, 0);
    } else if (songQueueRef.current) {
      const currentId = queueRef.current[indexRef.current]?.id;
      const index = songs.findIndex((song) => song.id === currentId);
      if (index >= 0) {
        songQueueRef.current = false;
        updateQueue(songs, index);
      }
    }
  }, [updateQueue]);

  const playTrack = useCallback((songs, index) => {
    const song = songs[index];
    const audio = audioRef.current;
    if (!song || !audio) return;

    if (loadedSongIdRef.current === song.id) {
      updateQueue(songs, index);
      setPlaybackError("");
      if (audio.paused) {
        audio.play().catch((error) => {
          if (error?.name === "AbortError") return;
          setPlaybackError("Não foi possível reproduzir esta música.");
          setIsPlaying(false);
        });
      } else {
        audio.pause();
      }
      return;
    }

    startTrack(songs, index);
  }, [startTrack, updateQueue]);

  const playSong = useCallback((song) => {
    autoAdvanceRef.current = false;
    const index = queueRef.current.findIndex((item) => item.id === song.id);
    if (index >= 0) {
      playTrack(queueRef.current, index);
    } else {
      songQueueRef.current = true;
      playTrack([song], 0);
    }
  }, [playTrack]);

  const playPlaylistTrack = useCallback((songs, index) => {
    songQueueRef.current = false;
    autoAdvanceRef.current = true;
    playTrack(songs, index);
  }, [playTrack]);

  const playCurrent = useCallback(() => {
    const songs = queueRef.current;
    const index = indexRef.current;
    if (index < 0 || !songs[index]) return;
    autoAdvanceRef.current = true;
    playTrack(songs, index);
  }, [playTrack]);

  const playPrevious = useCallback(() => {
    const index = indexRef.current;
    if (index > 0) {
      autoAdvanceRef.current = true;
      startTrack(queueRef.current, index - 1);
    }
  }, [startTrack]);

  const playNext = useCallback(() => {
    const index = indexRef.current;
    if (index >= 0 && index < queueRef.current.length - 1) {
      autoAdvanceRef.current = true;
      startTrack(queueRef.current, index + 1);
    }
  }, [startTrack]);

  const pausePlayback = useCallback(() => {
    autoAdvanceRef.current = false;
    audioRef.current?.pause();
  }, []);

  const seek = useCallback((nextTime) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(nextTime)) return;
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  }, []);

  useEffect(() => {
    if (shouldPauseOnNavigation(previousPathnameRef.current, pathname)) {
      autoAdvanceRef.current = false;
      audioRef.current?.pause();
    }
    previousPathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const pauseWhenHidden = () => {
      if (shouldPauseBackgroundPlayback(pathname, document.visibilityState)) {
        audioRef.current?.pause();
      }
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    pauseWhenHidden();
    return () => document.removeEventListener("visibilitychange", pauseWhenHidden);
  }, [pathname]);

  useEffect(() => {
    const session = navigator.mediaSession;
    if (!session) return undefined;
    const handlers = {
      play: () => {
        if (!shouldPauseBackgroundPlayback(pathname, document.visibilityState) &&
            audioRef.current?.paused) {
          playTrack(queueRef.current, indexRef.current);
        }
      },
      pause: () => audioRef.current?.pause(),
      previoustrack: currentIndex > 0 ? () => {
        if (!shouldPauseBackgroundPlayback(pathname, document.visibilityState)) playPrevious();
      } : null,
      nexttrack: currentIndex >= 0 && currentIndex < queue.length - 1 ? () => {
        if (!shouldPauseBackgroundPlayback(pathname, document.visibilityState)) playNext();
      } : null,
    };
    const registered = [];
    for (const [action, handler] of Object.entries(handlers)) {
      try {
        session.setActionHandler(action, handler);
        registered.push(action);
      } catch (error) {
        if (!(error instanceof TypeError) && error?.name !== "NotSupportedError") throw error;
        console.warn(`Controle de mídia não disponível: ${action}`, error);
      }
    }
    return () => {
      for (const action of registered) session.setActionHandler(action, null);
    };
  }, [pathname, currentIndex, queue.length, playTrack, playPrevious, playNext]);

  useEffect(() => {
    const session = navigator.mediaSession;
    if (session) {
      session.playbackState = loadedSongIdRef.current === null
        ? "none"
        : isPlaying ? "playing" : "paused";
    }
  }, [isPlaying, currentSong]);

  useEffect(() => () => {
    if (navigator.mediaSession) {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = "none";
    }
  }, []);

  const handleEnded = () => {
    const nextIndex = indexRef.current + 1;
    const songRoute = matchPath("/musicas/:id", pathname);
    const showingSong = songRoute && Number.isInteger(Number(songRoute.params.id));
    if (autoAdvanceRef.current && !showingSong && nextIndex < queueRef.current.length) {
      startTrack(queueRef.current, nextIndex);
    } else {
      setIsPlaying(false);
      if (audioRef.current) audioRef.current.currentTime = 0;
      setCurrentTime(0);
    }
  };

  const value = useMemo(() => ({
    queue,
    currentIndex,
    currentSong,
    isPlaying,
    currentTime,
    duration,
    playbackError,
    timelineSongId,
    setTimelineSongId,
    initializeQueue,
    playTrack: playPlaylistTrack,
    playSong,
    playCurrent,
    playPrevious,
    playNext,
    seek,
  }), [
    queue,
    currentIndex,
    currentSong,
    isPlaying,
    currentTime,
    duration,
    playbackError,
    timelineSongId,
    initializeQueue,
    playPlaylistTrack,
    playSong,
    playCurrent,
    playPrevious,
    playNext,
    seek,
  ]);

  return (
    <MusicPlayerContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="none"
        onLoadedMetadata={(event) => {
          const nextDuration = event.currentTarget.duration;
          if (Number.isFinite(nextDuration) && nextDuration > 0) setDuration(nextDuration);
        }}
        onDurationChange={(event) => {
          const nextDuration = event.currentTarget.duration;
          if (Number.isFinite(nextDuration) && nextDuration > 0) setDuration(nextDuration);
        }}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onPlay={(event) => {
          if (shouldPauseBackgroundPlayback(pathname, document.visibilityState)) {
            event.currentTarget.pause();
          } else {
            setIsPlaying(true);
          }
        }}
        onPause={() => setIsPlaying(false)}
        onError={(event) => {
          if (event.currentTarget.error?.code === 1) return;
          setPlaybackError("Não foi possível reproduzir esta música.");
          setIsPlaying(false);
        }}
        onEnded={handleEnded}
        className="hidden"
      />
    </MusicPlayerContext.Provider>
  );
}

export function useMusicPlayer() {
  const context = useContext(MusicPlayerContext);
  if (!context) {
    throw new Error("useMusicPlayer deve ser usado dentro de MusicPlayerProvider.");
  }
  return context;
}
