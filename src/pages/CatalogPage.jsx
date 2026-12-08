import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { useSongCatalog } from "@/api/songs.js";
import FavoriteButton from "@/components/FavoriteButton.jsx";
import MarqueeText from "@/components/MarqueeText.jsx";
import { useFavorites } from "@/lib/favorites.js";
import { useCreditsPreference } from "@/lib/creditsPreference.js";
import { filterExperimentalSongs } from "@/lib/experimentalHome.js";
import { filterServiceSongs, useServiceThemes } from "@/lib/serviceThemes.js";
import {
  canManageSongs,
  filterSongs,
  getSongLyricAuthor,
  lyricExcerpt,
} from "@/lib/songs.js";

export default function CatalogPage({ mode, preferenceError = "" }) {
  const canManage = canManageSongs();
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const { songs, status, error } = useSongCatalog();
  const serviceWindow = useServiceThemes();
  const searchInputRef = useRef(null);
  const shareDialogRef = useRef(null);
  const { favoriteIds, favoriteError, toggleFavorite } = useFavorites();
  const { visible: showCredits, error: creditsError } = useCreditsPreference();

  const filtered = useMemo(() => {
    const matches = filterServiceSongs(filterSongs(songs, query), serviceWindow);
    return mode ? filterExperimentalSongs(matches, mode) : matches;
  }, [serviceWindow, songs, query, mode]);

  useEffect(() => {
    if (showSearch) {
      searchInputRef.current?.focus();
    }
  }, [showSearch]);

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
        {mode ? (
          <Link to="/" aria-label="Voltar à home" className="-ml-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8">
            <span aria-hidden className="text-xl leading-none">‹</span>
          </Link>
        ) : null}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold leading-tight text-white landscape-mobile:text-base">
            {mode === "letras" ? "Letras" : mode === "vozes" ? "Vozes" : "Coletânea de Louvor"}
          </h1>
        </div>
        {!mode ? (
          <button
            type="button"
            onClick={() => shareDialogRef.current?.showModal()}
            aria-label="Compartilhar aplicativo"
            title="Compartilhar aplicativo"
            aria-haspopup="dialog"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/90 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8"
          >
            <ShareIcon />
          </button>
        ) : null}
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

      {!mode ? (
        <dialog
          ref={shareDialogRef}
          aria-labelledby="share-qr-title"
          aria-describedby="share-qr-tip"
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
          className="share-qr-dialog m-auto max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl bg-card p-4 pt-1 text-ink shadow-xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 id="share-qr-title" className="text-sm font-semibold">Compartilhar aplicativo</h2>
            <button
              type="button"
              onClick={() => shareDialogRef.current?.close()}
              aria-label="Fechar QR Code"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-xl text-ink-soft hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              <span aria-hidden>×</span>
            </button>
          </div>
          <div className="rounded-xl bg-white p-3">
            <QRCodeSVG
              value={new URL(import.meta.env.BASE_URL || "/", `${window.location.origin}/`).href}
              size={320}
              style={{ width: "min(75vw, 55dvh, 320px)", height: "auto" }}
              marginSize={4}
              title="QR Code para abrir o aplicativo"
            />
          </div>
          <p id="share-qr-tip" className="mt-3 max-w-[320px] text-center text-xs text-ink-soft">
            Aponte a câmera de outro celular para abrir o aplicativo.
          </p>
        </dialog>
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
            placeholder="Número, título ou letra"
            aria-label="Pesquisar música"
            type="search"
          />
        </div>
      ) : null}

      {serviceWindow.active ? (
        <p className="border-b border-line bg-paper px-4 py-2 text-sm text-ink-soft">
          Modo ceia ativado
        </p>
      ) : null}
      {favoriteError ? (
        <p role="alert" className="px-4 py-2 text-sm text-danger">
          {favoriteError}
        </p>
      ) : null}
      {creditsError ? <p role="alert" className="px-4 py-2 text-sm text-danger">{creditsError}</p> : null}
      {preferenceError ? <p role="alert" className="px-4 py-2 text-sm text-danger">{preferenceError}</p> : null}
      {status === "loading" ? (
        <div className="space-y-2 p-4" aria-hidden>
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-12 animate-pulse rounded-xl bg-paper" />
          ))}
        </div>
      ) : status === "error" ? (
        <p className="px-4 py-10 text-center text-sm text-ink-soft">{error}</p>
      ) : filtered.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="text-base font-medium">
            {songs.length === 0
              ? "Nenhuma música ainda"
              : serviceWindow.active && filtered.length === 0 && !query
                ? "Nenhuma música neste horário"
                : mode && !query
                  ? "Nenhuma música disponível"
                  : "Nenhum resultado"}
          </p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-ink-soft">
            {songs.length === 0
              ? canManage
                ? "A coletânea começa com o catálogo local. Inclua a primeira letra em Nova."
                : "Nenhuma música disponível no catálogo."
              : mode && !query
                ? "As músicas desta lista aparecerão aqui quando estiverem disponíveis."
                : "Tente outro número, título ou trecho da letra."}
          </p>
        </div>
      ) : (
        <ul>
          {filtered.map((song) => (
            <li
              key={song.id}
              className="flex min-w-0 items-stretch border-b border-line/80 px-2 last:border-b-0"
            >
              <Link
                to={`/musicas/${song.id}`}
                state={mode ? { categoryReturn: `/catalogo/${mode}`, viewMode: mode === "vozes" ? "vozes" : "letra" } : undefined}
                className="flex min-h-14 min-w-0 flex-1 items-stretch gap-3 px-2 py-3 hover:bg-paper"
              >
                <span className="flex w-[3ch] shrink-0 items-center justify-end self-center text-[0.9375rem] font-medium tabular-nums">
                  {String(song.numero).padStart(3, "0")}
                </span>
                <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
                <span className="flex min-w-0 flex-1 items-center">
                  <span className="min-w-0 flex-1">
                    <MarqueeText text={song.titulo} className="text-[0.9375rem] font-medium" />
                    {showCredits && (getSongLyricAuthor(song) || song.ano) ? (
                      <p className="mt-0.5 truncate text-xs leading-snug text-ink-soft">
                        {[getSongLyricAuthor(song), song.ano].filter(Boolean).join(" · ")}
                      </p>
                    ) : null}
                    <LyricExcerpt song={song} query={query} />
                  </span>
                </span>
              </Link>
              <FavoriteButton
                favorite={favoriteIds.includes(Number(song.id))}
                onToggle={() => toggleFavorite(song.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function LyricExcerpt({ song, query }) {
  const excerpt = lyricExcerpt(song, query);
  if (!excerpt) return null;
  return (
    <p className="mt-0.5 truncate text-xs leading-snug text-ink-soft">
      {excerpt.before}
      <span className="font-medium text-ink">{excerpt.match}</span>
      {excerpt.after}
    </p>
  );
}

function ShareIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4" />
    </svg>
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
