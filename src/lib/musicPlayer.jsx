import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import { getAudioUrl } from "@/api/songs.js";

const MusicPlayerContext = createContext(null);
const BACKGROUND_PLAYBACK_KEY = "coletanea-background-playback";

function readBackgroundPreference() {
  try {
    return localStorage.getItem(BACKGROUND_PLAYBACK_KEY) !== "off";
  } catch {
    return true;
  }
}

export function MusicPlayerProvider({ children }) {
  const { pathname } = useLocation();
  const audioRef = useRef(null);
  const queueRef = useRef([]);
  const indexRef = useRef(-1);
  const loadedSongIdRef = useRef(null);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackError, setPlaybackError] = useState("");
  const [continueInBackground, setContinueInBackgroundState] = useState(
    readBackgroundPreference,
  );
  const isPlaylistRoute = pathname === "/previsualizacao";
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

    updateQueue(songs, index);
    loadedSongIdRef.current = song.id;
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
    if (!songs.length || queueRef.current.length) return;
    updateQueue(songs, 0);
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

  const playCurrent = useCallback(() => {
    const songs = queueRef.current;
    const index = indexRef.current;
    if (index < 0 || !songs[index]) return;
    playTrack(songs, index);
  }, [playTrack]);

  const playPrevious = useCallback(() => {
    const index = indexRef.current;
    if (index > 0) startTrack(queueRef.current, index - 1);
  }, [startTrack]);

  const playNext = useCallback(() => {
    const index = indexRef.current;
    if (index >= 0 && index < queueRef.current.length - 1) {
      startTrack(queueRef.current, index + 1);
    }
  }, [startTrack]);

  const seek = useCallback((nextTime) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(nextTime)) return;
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  }, []);

  const setContinueInBackground = useCallback((nextValue) => {
    const enabled = Boolean(nextValue);
    setContinueInBackgroundState(enabled);
    try {
      localStorage.setItem(BACKGROUND_PLAYBACK_KEY, enabled ? "on" : "off");
    } catch {
      // The preference remains active for the current session.
    }
  }, []);

  useEffect(() => {
    const pauseWhenHidden = () => {
      if (
        document.visibilityState === "hidden" &&
        !(isPlaylistRoute && continueInBackground)
      ) {
        audioRef.current?.pause();
      }
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    pauseWhenHidden();
    return () => document.removeEventListener("visibilitychange", pauseWhenHidden);
  }, [continueInBackground, isPlaylistRoute]);

  const handleEnded = () => {
    const nextIndex = indexRef.current + 1;
    if (nextIndex < queueRef.current.length) {
      startTrack(queueRef.current, nextIndex);
    } else {
      setIsPlaying(false);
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
    continueInBackground,
    initializeQueue,
    playTrack,
    playCurrent,
    playPrevious,
    playNext,
    seek,
    setContinueInBackground,
  }), [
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
        onPlay={() => setIsPlaying(true)}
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
