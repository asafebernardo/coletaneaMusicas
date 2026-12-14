import { useEffect, useMemo, useRef, useState } from "react";
import PageHeader from "@/components/PageHeader.jsx";
import { useSongCatalog } from "@/api/songs.js";
import { chordedStanzas } from "@/lib/chords.js";
import { useActiveCommunity } from "@/lib/communities.js";
import { getSongLyricAuthor } from "@/lib/songs.js";
import "@/pages/PrototypeFdPage.css";

const SONGS_PER_INDEX_PAGE = 32;
const SONGS_PER_LOAD = 1;
const SONGS_PER_PRINT_BATCH = 8;

export default function PrototypeFdPage() {
  const { songs, status, error } = useSongCatalog();
  const community = useActiveCommunity();
  const [preparingPrint, setPreparingPrint] = useState(false);
  const [visibleSongCount, setVisibleSongCount] = useState(SONGS_PER_LOAD);
  const loadMoreRef = useRef(null);
  const bookSongs = useMemo(
    () => [...songs].sort((a, b) => Number(a.numero) - Number(b.numero)),
    [songs],
  );
  const indexPageCount = Math.max(1, Math.ceil(bookSongs.length / SONGS_PER_INDEX_PAGE));
  const loadedSongs = bookSongs.slice(0, visibleSongCount);
  const hasMoreSongs = loadedSongs.length < bookSongs.length;

  useEffect(() => {
    if (preparingPrint || !hasMoreSongs || !loadMoreRef.current || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisibleSongCount((count) => Math.min(bookSongs.length, count + SONGS_PER_LOAD));
    }, { rootMargin: "600px 0px" });
    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [bookSongs.length, hasMoreSongs, preparingPrint]);

  useEffect(() => {
    if (!preparingPrint || status !== "ready" || visibleSongCount >= bookSongs.length) return undefined;
    const timer = window.setTimeout(() => {
      setVisibleSongCount((count) => Math.min(bookSongs.length, count + SONGS_PER_PRINT_BATCH));
    }, 24);
    return () => window.clearTimeout(timer);
  }, [bookSongs.length, preparingPrint, status, visibleSongCount]);

  useEffect(() => {
    if (!preparingPrint || status !== "ready" || visibleSongCount < bookSongs.length) return undefined;
    let firstFrame = 0;
    let secondFrame = 0;
    const finishPrint = () => setPreparingPrint(false);
    firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => window.print());
    });
    window.addEventListener("afterprint", finishPrint);
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
      window.removeEventListener("afterprint", finishPrint);
    };
  }, [bookSongs.length, preparingPrint, status, visibleSongCount]);

  return (
    <div className="fd-prototype-view flex h-full min-h-0 min-w-0 flex-col">
      <PageHeader title="Prot\u00f3tipo FD" subtitle="Songbook editorial para impress\u00e3o" backTo="/more" backLabel="Voltar para Mais+" />
      <div className="fd-book-controls flex shrink-0 items-center justify-between gap-3 border-b border-line bg-card px-4 py-3">
        <p className="text-xs text-ink-soft">{preparingPrint ? `Preparando PDF: ${loadedSongs.length} de ${bookSongs.length} m\u00fasicas` : `Cancioneiro: ${loadedSongs.length} de ${bookSongs.length} m\u00fasicas carregadas`}</p>
        <button type="button" onClick={() => setPreparingPrint(true)} disabled={preparingPrint || status !== "ready"} className="h-9 shrink-0 rounded-full bg-pine px-4 text-xs font-semibold text-white hover:bg-pine-dark disabled:opacity-60">{preparingPrint ? "Preparando PDF..." : "Exportar PDF"}</button>
      </div>
      {status === "loading" ? (
        <p className="p-8 text-center text-sm text-ink-soft">Carregando o cancioneiro...</p>
      ) : status === "error" ? (
        <p role="alert" className="p-8 text-center text-sm text-danger">{error}</p>
      ) : (
        <main className="fd-print-book min-h-0 flex-1 overflow-y-auto bg-[#e6dfd4] px-3 py-6 sm:px-8">
          <CoverPage />
          {Array.from({ length: Math.max(1, Math.ceil(loadedSongs.length / SONGS_PER_INDEX_PAGE)) }, (_, indexPage) => (
            <IndexPage
              key={`index-${indexPage}`}
              songs={loadedSongs.slice(indexPage * SONGS_PER_INDEX_PAGE, (indexPage + 1) * SONGS_PER_INDEX_PAGE)}
              firstSongIndex={indexPage * SONGS_PER_INDEX_PAGE}
              pageNumber={indexPage + 2}
              indexPageCount={indexPageCount}
            />
          ))}
          {loadedSongs.map((song, index) => (
            <SongPage
              key={song.id}
              song={song}
              songIndex={index}
              pageNumber={indexPageCount + index + 2}
              communityName={community.nome}
            />
          ))}
          {!hasMoreSongs && <BackCover pageNumber={indexPageCount + bookSongs.length + 2} />}
          {hasMoreSongs && !preparingPrint ? (
            <div ref={loadMoreRef} className="mx-auto flex max-w-[210mm] justify-center py-8" aria-live="polite">
              <button type="button" onClick={() => setVisibleSongCount((count) => Math.min(bookSongs.length, count + SONGS_PER_LOAD))} className="rounded-full border border-line bg-card px-5 py-3 text-sm font-semibold text-ink hover:bg-card-muted">
                Carregar pr\u00f3ximas m\u00fasicas ({loadedSongs.length} de {bookSongs.length})
              </button>
            </div>
          ) : null}
        </main>
      )}
    </div>
  );
}

function CoverPage() {
  return (
    <article className="fd-page fd-cover">
      <CoverBotanicals />
      <div className="fd-cover-center">
        <p className="fd-cover-kicker">CANTAVI</p>
        <h1>COLET\u00c2NEA DE LOUVOR</h1>
        <span className="fd-cover-rule" aria-hidden="true" />
        <p className="fd-cover-subtitle">Letras, cifras e partituras de adora\u00e7\u00e3o</p>
      </div>
      <p className="fd-cover-credits">Minist\u00e9rio de Louvor &amp; Adora\u00e7\u00e3o <span aria-hidden="true">\u2022</span> Letras e Cifras</p>
    </article>
  );
}

function CoverBotanicals() {
  return (
    <svg className="fd-cover-art" viewBox="0 0 794 1123" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="#87987E" strokeWidth="2.1" strokeLinecap="round">
        <path d="M27 330 C98 248 113 147 83 55 M41 302 C90 290 112 267 133 224 M55 254 C19 238 13 210 15 185 M72 199 C113 182 133 151 145 119 M87 141 C54 118 47 88 49 64" />
        <path d="M767 793 C700 864 687 976 722 1067 M752 822 C704 833 676 861 658 905 M738 872 C777 888 784 917 783 945 M720 927 C678 944 660 974 651 1007 M704 986 C736 1007 743 1038 739 1065" />
      </g>
      <g fill="#87987E" opacity=".82">
        <ellipse cx="63" cy="278" rx="11" ry="28" transform="rotate(48 63 278)"/><ellipse cx="17" cy="211" rx="10" ry="25" transform="rotate(-35 17 211)"/>
        <ellipse cx="117" cy="169" rx="11" ry="27" transform="rotate(42 117 169)"/><ellipse cx="51" cy="104" rx="10" ry="25" transform="rotate(-30 51 104)"/>
        <ellipse cx="707" cy="856" rx="11" ry="28" transform="rotate(48 707 856)"/><ellipse cx="780" cy="916" rx="10" ry="25" transform="rotate(-35 780 916)"/>
        <ellipse cx="675" cy="958" rx="11" ry="27" transform="rotate(42 675 958)"/><ellipse cx="741" cy="1030" rx="10" ry="25" transform="rotate(-30 741 1030)"/>
      </g>
      <g fill="none" stroke="#B86B4B" strokeWidth="2">
        <path d="M146 55 C165 79 164 104 147 125 M144 70 C126 70 117 61 111 48 M155 86 C174 86 183 77 188 64 M149 105 C132 109 126 120 125 134" />
        <path d="M649 1060 C632 1036 634 1010 652 990 M651 1045 C669 1044 679 1054 684 1067 M642 1028 C624 1028 615 1037 610 1050 M649 1008 C666 1003 673 992 674 978" />
      </g>
      <g fill="#D4A359"><circle cx="151" cy="88" r="5"/><circle cx="642" cy="1025" r="5"/><circle cx="183" cy="117" r="3"/><circle cx="615" cy="997" r="3"/></g>
      <g fill="none" stroke="#C5B9A8" strokeWidth="1.4">
        <circle cx="397" cy="113" r="28"/><path d="M397 69v14 M397 143v14 M353 113h14 M427 113h14 M366 82l10 10 M418 134l10 10 M428 82l-10 10 M376 134l-10 10" />
      </g>
      <g fill="none" stroke="#B86B4B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity=".8">
        <path d="M713 166 C697 159 686 170 689 184 C692 197 709 204 719 216 C729 204 746 196 748 183 C750 170 738 160 725 166 L719 173Z M719 216 L719 246 M709 246h20" />
        <path d="M82 937c-12-14-28-6-26 8 2 9 13 15 19 22 7-8 18-14 19-23 1-12-12-18-21-7 M74 967v23 M67 990h16" />
      </g>
      <g fill="#D4A359"><circle cx="97" cy="166" r="3"/><circle cx="682" cy="943" r="3"/><circle cx="693" cy="264" r="3"/><circle cx="104" cy="849" r="3"/></g>
    </svg>
  );
}

function IndexPage({ songs, firstSongIndex, pageNumber, indexPageCount }) {
  return (
    <article className="fd-page fd-content-page fd-index-page" id={firstSongIndex === 0 ? "indice" : undefined}>
      <header className="fd-page-heading">
        <h2>\u00cdNDICE</h2>
        {firstSongIndex > 0 ? <p>Continua\u00e7\u00e3o do \u00edndice</p> : null}
      </header>
      <ol className="fd-index-list">
        {songs.map((song, localIndex) => {
          const songIndex = firstSongIndex + localIndex;
          return (
            <li key={song.id}>
              <a href={`#${songAnchor(song, songIndex)}`}>
                <span className="fd-index-title">{songNumber(song)}. {String(song.titulo || "").toLocaleUpperCase("pt-BR")}</span>
                <span className="fd-index-leader" aria-hidden="true" />
                <span className="fd-index-page-number">{indexPageCount + songIndex + 2}</span>
              </a>
            </li>
          );
        })}
      </ol>
      <PageFooter pageNumber={pageNumber} />
    </article>
  );
}

function SongPage({ song, songIndex, pageNumber, communityName }) {
  const sections = songSections(song);
  return (
    <article className="fd-page fd-content-page fd-music-page" id={songAnchor(song, songIndex)}>
      <header className="fd-music-heading">
        <span className="fd-music-page-number">{pageNumber}</span>
        <p className="fd-book-community">{communityName}</p>
        <h2>{songNumber(song)}. {String(song.titulo || "").toLocaleUpperCase("pt-BR")}</h2>
        {getSongLyricAuthor(song) ? <p className="fd-song-author">{getSongLyricAuthor(song)}</p> : null}
      </header>
      <div className="fd-song-body">
        {sections.verses.flatMap(chunkLines).map((stanza, index) => <ChordBlock key={`verse-${index}`} lines={stanza} />)}
        {sections.chorus.length ? (
          <section className="fd-chorus">
            <h3>Refr\u00e3o:</h3>
            {chunkLines(sections.chorus).map((stanza, index) => <ChordBlock key={`chorus-${index}`} lines={stanza} />)}
          </section>
        ) : null}
      </div>
      <BotanicalCorner />
      <PageFooter pageNumber={pageNumber} linkToIndex />
    </article>
  );
}

function ChordBlock({ lines }) {
  return (
    <div className="fd-stanza">
      {lines.map((line, index) => (
        <div className="fd-lyric-line" key={index}>
          {line.chord.trim() ? <div className="fd-chord-line"><strong>{line.chord}</strong></div> : null}
          <div className="fd-lyric-text">{line.text || " "}</div>
        </div>
      ))}
    </div>
  );
}

function BotanicalCorner() {
  return (
    <svg className="fd-song-botanical" viewBox="0 0 180 180" aria-hidden="true">
      <g fill="none" stroke="#87987E" strokeWidth="2" strokeLinecap="round"><path d="M18 165 C65 145 102 103 139 30 M47 145 C38 122 42 105 55 91 M74 123 C98 123 114 111 126 94 M100 91 C92 69 98 54 112 42 M127 59 C147 63 159 56 169 42"/></g>
      <g fill="#87987E"><ellipse cx="45" cy="111" rx="7" ry="18" transform="rotate(-35 45 111)"/><ellipse cx="108" cy="116" rx="7" ry="18" transform="rotate(55 108 116)"/><ellipse cx="99" cy="61" rx="7" ry="17" transform="rotate(-32 99 61)"/><ellipse cx="150" cy="58" rx="7" ry="17" transform="rotate(60 150 58)"/></g>
      <circle cx="77" cy="130" r="4" fill="#D4A359"/><circle cx="134" cy="78" r="4" fill="#B86B4B"/>
    </svg>
  );
}

function BackCover({ pageNumber }) {
  return (
    <article className="fd-page fd-cover fd-back-cover">
      <BackCoverBotanicals />
      <blockquote>"Cantai ao Senhor um c\u00e2ntico novo; cantai ao Senhor, toda a terra."<cite>Salmo 96:1</cite></blockquote>
      <p className="fd-back-presentation">Esta colet\u00e2nea re\u00fane can\u00e7\u00f5es de louvor em letras e cifras para acompanhar comunidades, encontros e momentos de adora\u00e7\u00e3o.</p>
      <PageFooter pageNumber={pageNumber} />
    </article>
  );
}

function BackCoverBotanicals() {
  return (
    <svg className="fd-back-art" viewBox="0 0 794 1123" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="#87987E" strokeWidth="2.2" strokeLinecap="round"><path d="M24 190 C78 151 117 111 157 49 M55 167 C48 139 56 119 72 101 M91 134 C117 139 137 128 150 109 M113 105 C105 82 113 62 131 51"/><path d="M770 928 C710 968 674 1010 638 1074 M741 951 C748 979 740 999 723 1016 M705 984 C679 978 661 989 648 1008 M683 1015 C691 1038 683 1057 665 1069"/></g>
      <g fill="#87987E"><ellipse cx="59" cy="139" rx="9" ry="23" transform="rotate(-35 59 139)"/><ellipse cx="131" cy="124" rx="9" ry="23" transform="rotate(55 131 124)"/><ellipse cx="109" cy="70" rx="8" ry="21" transform="rotate(-30 109 70)"/><ellipse cx="720" cy="980" rx="9" ry="23" transform="rotate(145 720 980)"/><ellipse cx="666" cy="1000" rx="9" ry="23" transform="rotate(-125 666 1000)"/><ellipse cx="689" cy="1050" rx="8" ry="21" transform="rotate(150 689 1050)"/></g>
      <circle cx="164" cy="86" r="5" fill="#B86B4B"/><circle cx="634" cy="1037" r="5" fill="#D4A359"/>
    </svg>
  );
}

function PageFooter({ pageNumber, linkToIndex = false }) {
  return (
    <footer className="fd-page-footer">
      {linkToIndex ? <a href="#indice">\u2191 Voltar ao \u00edndice</a> : <span>COLET\u00c2NEA DE LOUVOR</span>}
      {linkToIndex ? null : <span>{pageNumber}</span>}
    </footer>
  );
}

function songSections(song) {
  const main = bookSections(song.letra || "", song.cifraLetra || []);
  const refrain = bookSections(song.refrao || "", song.cifraRefrao || []);
  return { verses: main.verses, chorus: [...main.chorus, ...refrain.verses.flat(), ...refrain.chorus] };
}

function bookSections(text, chords) {
  const verses = [];
  const chorus = [];
  for (const stanza of chordedStanzas(text, chords)) {
    const cleaned = stanza.map((line) => ({ ...line, text: cleanBookText(line.text) })).filter((line) => line.text.trim());
    if (!cleaned.length) continue;
    const label = cleaned[0].text.trim().replace(/:$/, "").toLocaleLowerCase("pt-BR").normalize("NFD").replace(/\p{Diacritic}/gu, "");
    const isChorus = ["refrao", "coro"].includes(label);
    const lines = isChorus ? cleaned.slice(1) : cleaned;
    if (!lines.length) continue;
    if (isChorus) chorus.push(...lines);
    else verses.push(lines);
  }
  return { verses, chorus };
}

function cleanBookText(value) {
  const sectionLabels = new Set(["intro", "solo", "instrumental", "interludio", "ponte", "bridge", "final", "outro", "verso", "verse"]);
  return String(value || "").replace(/\[([^\]]+)\]/g, (marker, label) => {
    const normalized = label.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();
    if (["refrao", "coro", "chorus"].includes(normalized)) return "Refr\u00e3o:";
    return sectionLabels.has(normalized.replace(/\s+\d+$/, "")) ? "" : marker;
  });
}

function chunkLines(lines, maxLines = 2) {
  const chunks = [];
  for (let index = 0; index < lines.length; index += maxLines) chunks.push(lines.slice(index, index + maxLines));
  return chunks;
}

function songNumber(song) {
  const value = Number(song.numero);
  return String(Number.isFinite(value) && value > 0 ? value : 0).padStart(2, "0");
}

function songAnchor(song, index) {
  return `musica-${String(index + 1).padStart(2, "0")}-${String(song.id).replace(/[^a-zA-Z0-9_-]/g, "-")}`;
}

