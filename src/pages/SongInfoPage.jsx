import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { getSong, messageForSongError } from "@/api/songs.js";
import FavoriteButton from "@/components/FavoriteButton.jsx";
import SongDetailsFull from "@/components/SongDetails.jsx";
import SongPreview, { SongPreviewToggle } from "@/components/SongPreview.jsx";
import SongScroll from "@/components/SongScroll.jsx";
import { useFavorites } from "@/lib/favorites.js";
import { useMusicPlayer } from "@/lib/musicPlayer.jsx";

export default function SongInfoPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const numericId = Number(id);
  const idOk = Number.isInteger(numericId);
  const returnToPlaylist = location.state?.returnTo === "/previsualizacao";
  const [song, setSong] = useState(null);
  const [status, setStatus] = useState(idOk ? "loading" : "missing");
  const [error, setError] = useState("");
  const [leaving, setLeaving] = useState(false);
  const leaveTimeout = useRef(null);
  const { favoriteIds, favoriteError, toggleFavorite } = useFavorites();
  const { currentSong, playbackError } = useMusicPlayer();
  const isFavorite = favoriteIds.includes(Number(song?.id));

  useEffect(() => () => window.clearTimeout(leaveTimeout.current), []);

  useEffect(() => {
    if (!idOk) return undefined;
    let active = true;
    getSong(numericId)
      .then((data) => {
        if (!active) return;
        setSong(data);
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
  }, [idOk, numericId]);

  const returnToSong = (event) => {
    if (returnToPlaylist || !idOk || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (leaving) {
      event.preventDefault();
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    setLeaving(true);
    leaveTimeout.current = window.setTimeout(() => navigate(`/musicas/${numericId}`, {
      state: { categoryReturn: location.state?.categoryReturn, viewMode: location.state?.viewMode },
    }), 200);
  };

  return (
    <div className={`${leaving ? "song-info-leave" : ""} relative flex h-full min-h-0 flex-1 flex-col overflow-hidden`}>
      <header className="flex h-14 shrink-0 items-center border-b border-pine-dark bg-pine px-2 text-white shadow-sm landscape-mobile:h-11">
        <div className="flex w-full items-center gap-1">
          <Link
            to={returnToPlaylist ? "/previsualizacao" : idOk ? `/musicas/${numericId}` : "/"}
            state={{ categoryReturn: location.state?.categoryReturn, viewMode: location.state?.viewMode }}
            onClick={returnToSong}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8"
            aria-label={returnToPlaylist ? "Voltar para Playlists" : "Voltar à música"}
          >
            <span aria-hidden className="text-xl leading-none">
              ‹
            </span>
          </Link>
          <div className="min-w-0 flex-1 px-1">
            <h1 className="truncate text-base font-semibold text-white">
              Informações da música
            </h1>
          </div>
          <SongPreviewToggle song={song} />
          {song ? (
            <FavoriteButton
              variant="header"
              favorite={isFavorite}
              onToggle={() => toggleFavorite(song.id)}
            />
          ) : null}
        </div>
      </header>

      <SongPreview song={song} />

      <SongScroll>
        {favoriteError ? (
          <p role="alert" className="px-4 pt-3 text-sm text-danger">
            {favoriteError}
          </p>
        ) : null}
        {song && currentSong?.id === song.id && playbackError ? (
          <p role="alert" className="px-4 pt-3 text-sm text-danger">{playbackError}</p>
        ) : null}
        {status === "loading" ? (
          <div className="space-y-3 p-4" aria-hidden>
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="h-16 animate-pulse rounded-xl bg-paper" />
            ))}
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
          <SongDetailsFull song={song} />
        )}
      </SongScroll>
    </div>
  );
}
