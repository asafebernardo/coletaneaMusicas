import { useEffect } from "react";
import { useMusicPlayer } from "@/lib/musicPlayer.jsx";
import { useServiceThemes } from "@/lib/serviceThemes.js";

export default function ServicePlaybackLock() {
  const { blockPlayback } = useServiceThemes();
  const { isPlaying, pausePlayback } = useMusicPlayer();

  useEffect(() => {
    if (blockPlayback && isPlaying) pausePlayback();
  }, [blockPlayback, isPlaying, pausePlayback]);

  return null;
}
