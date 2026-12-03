import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { getSong, messageForSongError } from "@/api/songs.js";
import SongDetailsFull from "@/components/SongDetails.jsx";
import MarqueeText from "@/components/MarqueeText.jsx";
import SongScroll from "@/components/SongScroll.jsx";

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
      state: { categoryReturn: location.state?.categoryReturn },
    }), 200);
  };

  return (
    <div className={`${leaving ? "song-info-leave" : ""} relative flex h-full min-h-0 flex-1 flex-col overflow-hidden`}>
      <header className="flex h-14 shrink-0 items-center border-b border-pine-dark bg-pine px-2 text-white shadow-sm landscape-mobile:h-11">
        <div className="flex w-full items-center gap-1">
          <Link
            to={returnToPlaylist ? "/previsualizacao" : idOk ? `/musicas/${numericId}` : "/"}
            state={{ categoryReturn: location.state?.categoryReturn }}
            onClick={returnToSong}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8"
            aria-label={returnToPlaylist ? "Voltar para Playlists" : "Voltar à música"}
          >
            <span aria-hidden className="text-xl leading-none">
              ‹
            </span>
          </Link>
          <div className="min-w-0 flex-1 px-1">
            {song ? (
              <h1 className="flex min-h-6 min-w-0 items-stretch gap-3 text-white">
                <span className="flex w-[3ch] shrink-0 items-center justify-end text-base font-semibold tabular-nums leading-tight">
                  {String(song.numero).padStart(3, "0")}
                </span>
                <span aria-hidden className="w-px shrink-0 self-stretch bg-white/35" />
                <span className="flex min-w-0 flex-1 items-center">
                  <MarqueeText
                    text={song.titulo}
                    className="text-base font-semibold leading-tight"
                  />
                </span>
              </h1>
            ) : (
              <h1 className="truncate text-base font-semibold text-white">Informações da música</h1>
            )}
          </div>
        </div>
      </header>

      <SongScroll>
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
