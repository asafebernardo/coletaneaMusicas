import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import { useSongCatalog } from "@/api/songs.js";
import BetaBadge from "@/components/BetaBadge.jsx";
import MarqueeText from "@/components/MarqueeText.jsx";
import { CATEGORY_TYPES, categoryGroups } from "@/lib/categories.js";

const rowClass = "flex min-h-14 w-full min-w-0 items-center justify-between gap-3 border-b border-line/80 px-4 py-3 text-left hover:bg-paper";

export default function SongCategoriesPage() {
  const { type } = useParams();
  const location = useLocation();
  const [params] = useSearchParams();
  const selectedType = CATEGORY_TYPES.find((item) => item.id === type);
  const key = params.get("grupo");
  const { songs, status, error } = useSongCatalog();
  const groups = selectedType ? categoryGroups(songs, selectedType.id) : [];
  const selected = key !== null ? groups.find((group) => group.key === key) : null;
  const back = key !== null ? `/categorias/${type}` : selectedType ? "/categorias" : "/mais";
  const title = key !== null ? selected?.label || "Categoria" : selectedType?.label || "Categorias";

  return (
    <>
      <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-pine-dark bg-pine px-4 text-white shadow-sm landscape-mobile:h-11">
        <Link to={back} aria-label="Voltar" className="-ml-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
          <span aria-hidden className="text-xl leading-none">‹</span>
        </Link>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <h1 className="min-w-0 truncate text-lg font-semibold">{title}</h1>
          {!selectedType ? <BetaBadge /> : null}
        </div>
      </header>
      {!type ? (
        <ul>
          {CATEGORY_TYPES.map((item) => (
            <li key={item.id}>
              <Link to={`/categorias/${item.id}`} className={rowClass}>
                <span className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="flex w-[3ch] shrink-0 items-center justify-center text-pine">
                    <CategoryIcon type={item.id} />
                  </span>
                  <span aria-hidden className="h-6 w-px shrink-0 bg-ink-soft/35" />
                  <span className="truncate text-[15px] font-medium">{item.label}</span>
                </span>
                <span aria-hidden className="text-lg text-ink-soft">›</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : !selectedType ? (
        <p role="alert" className="p-4 text-sm text-danger">Categoria não encontrada.</p>
      ) : status === "loading" ? (
        <p className="p-4 text-sm text-ink-soft">Carregando músicas...</p>
      ) : status === "error" ? (
        <p role="alert" className="p-4 text-sm text-danger">{error}</p>
      ) : key !== null ? (
        !selected ? (
          <p className="p-4 text-sm text-ink-soft">Nenhuma música encontrada nesta categoria.</p>
        ) : (
          <ul>
            {selected.songs.map((song) => (
              <li key={song.id}>
                <Link to={`/musicas/${song.id}`} state={{ categoryReturn: location.pathname + location.search }} className={rowClass}>
                  <span className="w-[3ch] shrink-0 text-right text-[15px] font-medium tabular-nums">{String(song.numero).padStart(3, "0")}</span>
                  <span aria-hidden className="self-stretch w-px bg-ink-soft/35" />
                  <MarqueeText text={song.titulo} className="min-w-0 flex-1 text-[15px] font-medium" />
                </Link>
              </li>
            ))}
          </ul>
        )
      ) : groups.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-ink-soft">Nenhuma música com este dado cadastrado.</p>
      ) : (
        <ul>
          {groups.map((group) => (
            <li key={group.key}>
              <Link to={`/categorias/${type}?${new URLSearchParams({ grupo: group.key })}`} className={rowClass}>
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-medium">{group.label}</span>
                  <span className="block truncate text-xs text-ink-soft">
                    {group.compositor ? `${group.compositor} · ` : ""}{group.songs.length} {group.songs.length === 1 ? "música" : "músicas"}
                  </span>
                </span>
                <span aria-hidden className="text-lg text-ink-soft">›</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function CategoryIcon({ type }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {type === "autor" ? (
        <><path d="M5 19 16.5 7.5l2 2L7 21l-3 .5L5 19Z" /><path d="m15 9 2 2M14 4H5v12" /></>
      ) : type === "compositor" ? (
        <><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></>
      ) : type === "album" ? (
        <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="1" /></>
      ) : (
        <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4M17 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></>
      )}
    </svg>
  );
}
