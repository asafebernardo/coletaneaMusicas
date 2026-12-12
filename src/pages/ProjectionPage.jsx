import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { createPortal } from "react-dom";
import SongProjection from "@/components/SongProjection.jsx";
import PageHeader, { useHeaderIconButtonClass } from "@/components/PageHeader.jsx";
import MarqueeText from "@/components/MarqueeText.jsx";
import { useSongCatalog } from "@/api/songs.js";
import { filterSongs } from "@/lib/songs.js";
import { slideBackgroundFor } from "@/lib/slideBackgrounds.js";

function projectionForm(song) {
  return {
    titulo: song.titulo || "",
    grupo: song.grupo || "",
    autor: song.autor || "",
    letra: song.letra || "",
    refrao: song.refrao || "",
    letraVozes: song.letraVozes || "",
    cronologica: Boolean(song.cronologica),
    refraoPrimeiro: Boolean(song.refraoPrimeiro),
  };
}

export default function ProjectionPage() {
  const { songs, status, error } = useSongCatalog();
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [selected, setSelected] = useState(null);
  const searchInputRef = useRef(null);
  const iconButtonClass = useHeaderIconButtonClass();
  const filtered = useMemo(() => filterSongs(songs, query), [songs, query]);

  useEffect(() => {
    if (showSearch) searchInputRef.current?.focus();
  }, [showSearch]);

  const toggleSearch = () => {
  useEffect(() => {
    const openSongId = state?.openSongId;
    if (!openSongId || songs.length === 0) return;
    const match = songs.find((song) => Number(song.id) === Number(openSongId));
    if (match) setSelected(match);
  }, [state?.openSongId, songs]);

    setShowSearch((current) => {
      const next = !current;
      if (!next) setQuery("");
      return next;
    });
  };

  return (
    <>
      <PageHeader
        title="Projeção"
        subtitle="Escolha uma música e apresente na tela"
        backTo="/more"
        backLabel="Voltar para Mais+"
        actions={(
          <button
            type="button"
            onClick={toggleSearch}
            aria-expanded={showSearch}
            aria-label={showSearch ? "Fechar pesquisa" : "Pesquisar música"}
            className={iconButtonClass(showSearch)}
          >
            <SearchIcon />
          </button>
        )}
      />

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
            aria-label="Pesquisar música para projetar"
            type="search"
          />
        </div>
      ) : null}

      {status === "loading" ? (
        <div className="space-y-2 p-4" aria-hidden>
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-14 animate-pulse rounded-xl bg-paper" />
          ))}
        </div>
      ) : status === "error" ? (
        <p className="px-4 py-10 text-center text-sm text-ink-soft">{error}</p>
      ) : filtered.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="text-base font-medium">{songs.length === 0 ? "Nenhuma música ainda" : "Nenhum resultado"}</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-ink-soft">
            {songs.length === 0 ? "Nenhuma música disponível no catálogo." : "Tente outro número, título ou trecho da letra."}
          </p>
        </div>
      ) : (
        <ul>
          {filtered.map((song) => (
            <li key={song.id} className="border-b border-line/80 last:border-b-0">
              <button
                type="button"
                onClick={() => setSelected(song)}
                className="flex min-h-14 w-full min-w-0 items-stretch gap-3 px-4 py-3 text-left hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pine"
                aria-label={`Projetar ${song.titulo}`}
              >
                <span className="flex w-[3ch] shrink-0 items-center justify-end self-center text-[0.9375rem] font-medium tabular-nums">
                  {String(song.numero).padStart(3, "0")}
                </span>
                <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
                <span className="flex min-w-0 flex-1 items-center">
                  <MarqueeText text={song.titulo} className="text-[0.9375rem] font-medium" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected ? createPortal(
        <SongProjection
          key={selected.id}
          readOnly
          presentationOnly
          onClose={() => setSelected(null)}
          backgroundFile={slideBackgroundFor(selected.id)?.file || ""}
          backgroundCredit={slideBackgroundFor(selected.id)?.photographer || ""}
          form={projectionForm(selected)}
        />,
        document.body,
      ) : null}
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
