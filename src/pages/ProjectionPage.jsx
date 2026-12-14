import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import SongProjection from "@/components/SongProjection.jsx";
import PageHeader, { useHeaderIconButtonClass } from "@/components/PageHeader.jsx";
import MarqueeText from "@/components/MarqueeText.jsx";
import { useSongCatalog } from "@/api/songs.js";
import { filterSongs } from "@/lib/songs.js";
import { slideBackgroundFor } from "@/lib/slideBackgrounds.js";
import { useWebApp } from "@/lib/webLayout.js";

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
  const { state } = useLocation();
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [selected, setSelected] = useState(null);
  const [tabs, setTabs] = useState([]);
  const [activeTabId, setActiveTabId] = useState(null);
  const web = useWebApp();
  const searchInputRef = useRef(null);
  const iconButtonClass = useHeaderIconButtonClass();
  const filtered = useMemo(() => filterSongs(songs, query), [songs, query]);

  useEffect(() => {
    if (showSearch) searchInputRef.current?.focus();
  }, [showSearch]);

  useEffect(() => {
    const openSongId = state?.openSongId;
    if (!openSongId || songs.length === 0) return;
    const match = songs.find((song) => Number(song.id) === Number(openSongId));
    if (match) {
      setSelected(match);
      setTabs((current) => {
        if (current.some((song) => Number(song.id) === Number(match.id)) || current.length >= 10) return current;
        return [...current, match];
      });
      setActiveTabId(match.id);
    }
  }, [state?.openSongId, songs]);

  const toggleSearch = () => {
    setShowSearch((current) => {
      const next = !current;
      if (!next) setQuery("");
      return next;
    });
  };

  const activeTab = tabs.find((song) => Number(song.id) === Number(activeTabId)) || null;
  const displayedSong = activeTab || selected;
  const addSelectedTab = () => {
    if (!selected) return;
    const existing = tabs.find((song) => Number(song.id) === Number(selected.id));
    if (existing) {
      setActiveTabId(existing.id);
      return;
    }
    if (tabs.length >= 10) return;
    setTabs((current) => current.length >= 10 || current.some((song) => Number(song.id) === Number(selected.id))
      ? current
      : [...current, selected]);
    setActiveTabId(selected.id);
  };
  const closeTab = (songId) => {
    const index = tabs.findIndex((song) => Number(song.id) === Number(songId));
    const next = tabs.filter((song) => Number(song.id) !== Number(songId));
    setTabs(next);
    if (Number(activeTabId) === Number(songId)) {
      setActiveTabId(next[Math.max(0, index - 1)]?.id ?? null);
      if (next.length === 0 && Number(selected?.id) === Number(songId)) setSelected(null);
    }
  };

  const songList = (
    <>
      {showSearch ? (
        <div className="drop-in shrink-0 border-b border-line bg-card px-4 py-2.5 shadow-sm">
          <input
            ref={searchInputRef}
            className="h-10 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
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
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4" aria-hidden>
          {Array.from({ length: 5 }, (_, index) => <div key={index} className="h-14 animate-pulse rounded-xl bg-paper" />)}
        </div>
      ) : status === "error" ? (
        <p className="px-4 py-10 text-center text-sm text-ink-soft">{error}</p>
      ) : filtered.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="text-base font-medium">{songs.length === 0 ? "Nenhuma música ainda" : "Nenhum resultado"}</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-ink-soft">{songs.length === 0 ? "Nenhuma música disponível no catálogo." : "Tente outro número, título ou trecho da letra."}</p>
        </div>
      ) : (
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {filtered.map((song) => (
            <li key={song.id} className="border-b border-line/80 last:border-b-0">
              <button type="button" onClick={() => setSelected(song)} className={`flex min-h-12 w-full min-w-0 items-center gap-3 px-4 py-3 text-left hover:bg-paper ${Number(selected?.id) === Number(song.id) ? "bg-paper" : ""}`} aria-label={`Projetar ${song.titulo}`}>
                <span className="w-[3ch] shrink-0 text-right text-sm tabular-nums text-ink-soft">{String(song.numero).padStart(3, "0")}</span>
                <span aria-hidden className="w-px shrink-0 self-stretch bg-ink-soft/35" />
                <span className="min-w-0 flex-1"><MarqueeText text={song.titulo} className="text-sm font-medium" /></span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {web ? <div className="flex shrink-0 justify-end border-t border-line p-3">
        <button type="button" onClick={addSelectedTab} disabled={!selected || (tabs.length >= 10 && !tabs.some((song) => Number(song.id) === Number(selected.id)))} className="h-9 rounded-full bg-pine px-4 text-xs font-semibold text-white hover:bg-pine-dark disabled:cursor-not-allowed disabled:opacity-50">
          Adicionar aba{tabs.length >= 10 ? " (limite 10)" : ""}
        </button>
      </div> : null}
    </>
  );

  const projectionContent = (song) => song ? (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-2 sm:p-3">
      <SongProjection key={song.id} readOnly previewOnly backgroundFile={slideBackgroundFor(song.id)?.file || ""} backgroundCredit={slideBackgroundFor(song.id)?.photographer || ""} form={projectionForm(song)} />
    </div>
  ) : (
    <div className="flex min-h-0 flex-1 items-center justify-center p-8 text-center text-sm text-ink-soft">Selecione uma música na lista para visualizar os slides.</div>
  );

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col">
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

      {web ? (
        <>
          <div className="flex shrink-0 justify-end overflow-x-auto border-b border-line bg-card px-3 pt-2">
            <div className="flex min-w-0 items-end gap-1" role="tablist" aria-label="Músicas abertas na projeção">
              {tabs.map((song) => (
                <div key={song.id} role="presentation" className={`flex h-9 max-w-52 shrink-0 items-center rounded-t-lg border-x border-t px-2 ${Number(activeTabId) === Number(song.id) ? "border-line bg-paper text-ink" : "border-transparent text-ink-soft hover:bg-paper/70"}`}>
                  <button type="button" role="tab" aria-selected={Number(activeTabId) === Number(song.id)} onClick={() => setActiveTabId(song.id)} className="min-w-0 flex-1 truncate px-1 text-xs font-medium">{song.titulo}</button>
                  <button type="button" aria-label={`Fechar aba ${song.titulo}`} onClick={() => closeTab(song.id)} className="ml-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-line/60 hover:text-ink">×</button>
                </div>
              ))}
            </div>
          </div>
          <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
            <aside className="flex w-72 min-w-56 shrink-0 flex-col border-r border-line bg-card">{songList}</aside>
            <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">{projectionContent(displayedSong)}</section>
          </div>
        </>
      ) : !web && selected ? (
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex shrink-0 items-center gap-2 border-b border-line px-4 py-2">
            <button type="button" onClick={() => setSelected(null)} className="h-9 shrink-0 rounded-full px-3 text-sm font-medium text-ink hover:bg-paper">
              Voltar à lista
            </button>
            <h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{selected.titulo}</h2>
          </div>
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-2 sm:p-3">
            <SongProjection
              key={selected.id}
              readOnly
              previewOnly
              backgroundFile={slideBackgroundFor(selected.id)?.file || ""}
              backgroundCredit={slideBackgroundFor(selected.id)?.photographer || ""}
              form={projectionForm(selected)}
            />
          </div>
        </div>
      ) : <>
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
        <ul className="min-h-0 flex-1 overflow-y-auto">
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

      </>}
    </div>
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
