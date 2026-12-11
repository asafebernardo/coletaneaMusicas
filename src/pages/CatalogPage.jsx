import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import CommunityUpdateNotice from "@/components/CommunityUpdateNotice.jsx";
import SongListMenu from "@/components/SongListMenu.jsx";
import { useActiveVisualTheme } from "@/lib/appThemes.js";
import { isBuiltInCommunity, useActiveCommunity } from "@/lib/communities.js";
import { useI18n } from "@/lib/i18n.js";
import { catalogPath } from "@/lib/routes.js";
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
  const { t } = useI18n();
  const community = useActiveCommunity();
  const shellSubtitle = isBuiltInCommunity(community) ? t("Repertório") : community.nome;
  const canManage = canManageSongs();
  const visualTheme = useActiveVisualTheme();
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const { songs, status, error } = useSongCatalog();
  const serviceWindow = useServiceThemes();
  const searchInputRef = useRef(null);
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
      <header
        style={visualTheme ? { backgroundColor: visualTheme.headerBgColor, borderColor: visualTheme.headerBgColor } : undefined}
        className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-pine-dark bg-pine px-4 text-white shadow-sm landscape-mobile:h-11"
      >
        {mode ? (
          <Link to="/" aria-label={t("Voltar à home")} className="-ml-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8">
            <span aria-hidden className="text-xl leading-none">‹</span>
          </Link>
        ) : null}
        <div className="min-w-0 flex-1">
          {mode ? (
            <h1 className="truncate text-lg font-semibold leading-tight text-white landscape-mobile:text-base">
              {mode === "letras" ? t("Letras") : t("Vozes")}
            </h1>
          ) : (
            <>
              <h1 className="truncate text-base font-semibold leading-tight text-white">Cantavi</h1>
              <p className="truncate text-[0.6875rem] leading-tight text-white/80">{shellSubtitle}</p>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={toggleSearch}
          aria-expanded={showSearch}
          aria-label={showSearch ? t("Fechar pesquisa") : t("Pesquisar música")}
          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white landscape-mobile:h-8 landscape-mobile:w-8 ${
            showSearch
              ? "bg-white text-pine shadow-sm"
              : "text-white/90 hover:bg-white/15 hover:text-white"
          }`}
        >
          <SearchIcon />
        </button>
        <SongListMenu variant="pine" attached />
      </header>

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
            placeholder={t("Número, título ou letra")}
            aria-label={t("Pesquisar música")}
            type="search"
          />
        </div>
      ) : null}

      <CommunityUpdateNotice />
      {serviceWindow.active ? (
        <p className="border-b border-line bg-paper px-4 py-2 text-sm text-ink-soft">
          {t("Modo ceia ativado")}
        </p>
      ) : null}
      {favoriteError ? (
        <p role="alert" className="px-4 py-2 text-sm text-danger">
          {t(favoriteError)}
        </p>
      ) : null}
      {creditsError ? <p role="alert" className="px-4 py-2 text-sm text-danger">{t(creditsError)}</p> : null}
      {preferenceError ? <p role="alert" className="px-4 py-2 text-sm text-danger">{t(preferenceError)}</p> : null}
      {status === "loading" ? (
        <div className="space-y-2 p-4" aria-hidden>
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-12 animate-pulse rounded-xl bg-paper" />
          ))}
        </div>
      ) : status === "error" ? (
        <p className="px-4 py-10 text-center text-sm text-ink-soft">{t(error)}</p>
      ) : filtered.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="text-base font-medium">
            {songs.length === 0
              ? t("Nenhuma música ainda")
              : serviceWindow.active && filtered.length === 0 && !query
                ? t("Nenhuma música neste horário")
                : mode && !query
                  ? t("Nenhuma música disponível")
                  : t("Nenhum resultado")}
          </p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-ink-soft">
            {songs.length === 0
              ? canManage
                ? t("A coletânea começa com o catálogo local. Inclua a primeira letra em Nova.")
                : t("Nenhuma música disponível no catálogo.")
              : mode && !query
                ? t("As músicas desta lista aparecerão aqui quando estiverem disponíveis.")
                : t("Tente outro número, título ou trecho da letra.")}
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
                to={`/songs/${song.id}`}
                state={mode ? { categoryReturn: catalogPath(mode), viewMode: mode === "vozes" ? "vozes" : "letra" } : undefined}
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
