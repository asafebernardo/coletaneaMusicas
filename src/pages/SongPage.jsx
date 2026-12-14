import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { getSong, messageForSongError, useSongCatalog } from "@/api/songs.js";
import CommunityShellTitle from "@/components/CommunityShellTitle.jsx";
import FavoriteButton from "@/components/FavoriteButton.jsx";
import Lyrics from "@/components/Lyrics.jsx";
import SongPageBottomBar from "@/components/SongPageBottomBar.jsx";
import SongDownloadPanel from "@/components/SongDownloadPanel.jsx";
import SongShareLyricsPanel from "@/components/SongShareLyricsPanel.jsx";
import SongPageHeaderMenu from "@/components/SongPageHeaderMenu.jsx";
import SongTopMeta from "@/components/SongTopMeta.jsx";
import SongPreview, { SongPreviewToggle } from "@/components/SongPreview.jsx";
import SongProjection from "@/components/SongProjection.jsx";
import ThemeBackground from "@/components/ThemeBackground.jsx";
import { useActiveVisualTheme } from "@/lib/appThemes.js";
import { useShowsAdminUi } from "@/lib/adminUiPreview.js";
import { useActiveCommunity } from "@/lib/communities.js";
import { useI18n } from "@/lib/i18n.js";
import TransposeBar from "@/components/TransposeBar.jsx";
import {
  detectSongKey,
  songHasChords,
  transposeChordLines,
  transposeKeyLabel,
} from "@/lib/chords.js";
import {
  useChordsMenuVisibility,
  useChronologyMenuVisibility,
  resolveSongMenuOptionLocked,
  resolveSongMenuOptionVisible,
} from "@/lib/songMenuVisibility.js";
import {
  fontLimits,
  getSongLyricAuthor,
  readDefaultSongView,
  readFontSize,
  readShowChronological,
  songSupportsChronology,
  writeFontSize,
  writeShowChronological,
} from "@/lib/songs.js";
import { useCreditsPreference } from "@/lib/creditsPreference.js";
import { useFavorites } from "@/lib/favorites.js";
import { useSongMetaDisplayPreference, songMetaInHeader } from "@/lib/songMetaDisplayPreference.js";
import { useMusicPlayer } from "@/lib/musicPlayer.jsx";
import { serviceThemeSchedule, songAllowedInService, useServiceThemes } from "@/lib/serviceThemes.js";
import { slideBackgroundFor } from "@/lib/slideBackgrounds.js";
import { songHasVoices } from "@/lib/voices.js";
import { useCustomerPlan } from "@/lib/customerPlan.js";

export default function SongPage({ songId, projectionStage = false }) {
  const { t } = useI18n();
  const community = useActiveCommunity();
  const { id: routeId } = useParams();
  const id = songId != null ? String(songId) : routeId;
  const location = useLocation();
  const navigate = useNavigate();
  const returnPath = location.state?.categoryReturn;
  const categoryReturn = typeof returnPath === "string" &&
    (returnPath === "/catalog" || returnPath.startsWith("/categories/") || ["/catalog/lyrics", "/catalog/voices"].includes(returnPath))
    ? returnPath : "/catalog";
  const requestedView = ["letra", "vozes"].includes(location.state?.viewMode) ? location.state.viewMode : null;
  const fromSongInfo = Boolean(location.state?.fromSongInfo);
  const numericId = Number(id);
  const idOk = Number.isInteger(numericId);
  const [song, setSong] = useState(null);
  const [status, setStatus] = useState(idOk ? "loading" : "missing");
  const [error, setError] = useState("");
  const [fontSize, setFontSize] = useState(readFontSize);
  const [showChronological, setShowChronological] = useState(readShowChronological);
  const [showVoices, setShowVoices] = useState(false);
  const [showChords, setShowChords] = useState(false);
  const [transpose, setTranspose] = useState(0);
  const [selectedKey, setSelectedKey] = useState("");
  const [leaving, setLeaving] = useState(false);
  const [optionsMenuOpen, setOptionsMenuOpen] = useState(false);
  const [headerMenuFeedback, setHeaderMenuFeedback] = useState("");
  const [downloadPanelOpen, setDownloadPanelOpen] = useState(false);
  const [shareLyricsPanelOpen, setShareLyricsPanelOpen] = useState(false);
  const [showProjetorView, setShowProjetorView] = useState(projectionStage);
  const [showMobileProjection, setShowMobileProjection] = useState(false);
  const visualTheme = useActiveVisualTheme();
  const presentRef = useRef(null);
  const toolbarRef = useRef(null);
  const { songs } = useSongCatalog();
  const canManage = useShowsAdminUi();
  const { canViewChords } = useCustomerPlan();
  const { mode: chronoMenuVisibility } = useChronologyMenuVisibility();
  const { mode: chordsMenuVisibility } = useChordsMenuVisibility();
  const serviceWindow = useServiceThemes();
  const songBlocked = Boolean(song) && !songAllowedInService(serviceWindow, song.id);
  const originalAuthor = String(song?.autor ?? "").trim();
  const { visible: showCredits } = useCreditsPreference();
  const { placement, headerCentered } = useSongMetaDisplayPreference();
  const metaInHeader = songMetaInHeader(placement);
  const { favoriteIds, favoriteError, toggleFavorite } = useFavorites();
  const { currentSong, playbackError } = useMusicPlayer();
  const isFavorite = favoriteIds.includes(Number(song?.id));
  const isCurrentSong = Boolean(song && currentSong?.id === song.id);
  const hasVoices = songHasVoices(song);
  const supportsChronology = songSupportsChronology(song);
  const showChronoInMenu = resolveSongMenuOptionVisible(chronoMenuVisibility, {
    adminBypass: canManage,
    supported: supportsChronology,
  });
  const chronoMenuLocked = resolveSongMenuOptionLocked(chronoMenuVisibility, {
    adminBypass: canManage,
    supported: supportsChronology,
  });
  const lockLyricsToVoices = hasVoices && Boolean(song?.somenteVozes);
  const hasChords = songHasChords(song);
  const showChordsInMenu = canViewChords && resolveSongMenuOptionVisible(chordsMenuVisibility, {
    adminBypass: canManage,
    supported: hasChords && canViewChords,
  });
  const chordsMenuLocked = canViewChords && resolveSongMenuOptionLocked(chordsMenuVisibility, {
    adminBypass: canManage,
    supported: hasChords && canViewChords,
  });
  const activeVoices = (showVoices || lockLyricsToVoices) && !showChords;
  const baseKey = detectSongKey(song?.cifraLetra, song?.cifraRefrao);
  const currentKey =
    transpose === 0
      ? baseKey
      : selectedKey || (baseKey ? transposeKeyLabel(baseKey, transpose) : "");
  const preferFlats = String(currentKey || baseKey || "").includes("b");
  const cifraLetraView = showChords
    ? transposeChordLines(song?.cifraLetra, transpose, preferFlats)
    : song?.cifraLetra;
  const cifraRefraoView = showChords
    ? transposeChordLines(song?.cifraRefrao, transpose, preferFlats)
    : song?.cifraRefrao;
  const metaSummary = useMemo(() => {
    if (!song || !showCredits) return "";
    const author = getSongLyricAuthor(song);
    const year = originalAuthor ? song.ano : "";
    return [author, year].filter(Boolean).join(" · ");
  }, [song, showCredits, originalAuthor]);
  const activeViewMode = useMemo(() => {
    if ((projectionStage && showProjetorView) || showMobileProjection) return "projetor";
    if (showChords && hasChords) return "cifras";
    if (activeVoices) return "vozes";
    return "letra";
  }, [projectionStage, showProjetorView, showMobileProjection, showChords, hasChords, activeVoices]);
  const showProjectionPanel = Boolean(
    ((projectionStage && showProjetorView) || showMobileProjection) && status === "ready" && song,
  );
  const showSongToolbar = Boolean(song && status === "ready" && !songBlocked);

  useEffect(() => {
    if (!idOk) return undefined;
    let active = true;
    getSong(numericId)
      .then((data) => {
        if (!active) return;
        setSong(data);
        const defaultView = requestedView || readDefaultSongView();
        const hasSongVoices = songHasVoices(data);
        const hasSongChords = songHasChords(data);
        setShowVoices(
          hasSongVoices &&
            (defaultView === "vozes" || Boolean(data?.somenteVozes)),
        );
        setShowChords(canViewChords && defaultView === "cifra" && hasSongChords);
        setTranspose(0);
        setSelectedKey("");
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
  }, [idOk, numericId, requestedView, canViewChords]);

  useEffect(() => {
    if (!canViewChords) setShowChords(false);
  }, [canViewChords]);

  useEffect(() => {
    setShowProjetorView(projectionStage);
    setOptionsMenuOpen(false);
    setDownloadPanelOpen(false);
  }, [numericId, projectionStage]);

  useEffect(() => {
    if (!idOk) return;
    const fresh = songs.find((item) => Number(item.id) === numericId);
    if (fresh) setSong(fresh);
  }, [songs, idOk, numericId]);

  const goBack = (event) => {
    if (
      leaving ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    event.preventDefault();
    setLeaving(true);
    window.setTimeout(() => navigate(categoryReturn, { state: { fromSong: true } }), 190);
  };

  useEffect(() => {
    if (!optionsMenuOpen) return undefined;
    const onPointer = (event) => {
      if (!toolbarRef.current?.contains(event.target)) setOptionsMenuOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOptionsMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [optionsMenuOpen]);

  const changeFont = (delta) => {
    setFontSize((current) => {
      const next = Math.min(fontLimits.max, Math.max(fontLimits.min, current + delta));
      writeFontSize(next);
      return next;
    });
  };

  return (
    <div
      className={`${leaving ? "song-leave" : fromSongInfo ? "song-info-back" : "song-enter"} relative flex h-full min-h-0 flex-1 flex-col overflow-hidden`}
    >
      <header
        style={!projectionStage && visualTheme ? { backgroundColor: visualTheme.headerBgColor, borderColor: visualTheme.headerBgColor } : undefined}
        className={projectionStage
        ? "relative z-20 flex shrink-0 items-center gap-3 border-b border-line bg-paper pl-2 pr-3"
        : "relative z-20 flex min-h-14 shrink-0 items-center border-b border-pine-dark bg-pine px-2 text-white shadow-sm landscape-mobile:min-h-11"}>
        {!song && !projectionStage ? (
          <CommunityShellTitle
            community={community}
            className="absolute left-1/2 top-1/2 z-10 w-full max-w-[min(52vw,14rem)] -translate-x-1/2 -translate-y-1/2 px-2 landscape-mobile:max-w-[min(44vw,11rem)]"
          />
        ) : null}
        <div className={`flex min-w-0 flex-1 items-center gap-1 ${projectionStage ? "py-2" : "w-full"}`}>
          <Link
            to={categoryReturn}
            state={{ fromSong: true }}
            onClick={goBack}
            className={`inline-flex h-10 w-10 landscape-mobile:h-8 landscape-mobile:w-8 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 ${
              projectionStage
                ? "text-ink hover:bg-card focus-visible:ring-pine"
                : "text-white/85 hover:bg-white/15 hover:text-white focus-visible:ring-white"
            }`}
            aria-label={t("Voltar à lista")}
          >
            <span aria-hidden className="text-xl leading-none">
              ‹
            </span>
          </Link>
          <div className="min-w-0 flex-1 px-1">
            {song && metaInHeader ? (
              <SongTopMeta
                song={song}
                summary={metaSummary}
                centered={headerCentered}
                variant={projectionStage ? "paper" : "pine"}
              />
            ) : song ? (
              <p
                className={`text-base font-semibold tabular-nums leading-tight ${
                  projectionStage ? "text-ink" : "text-white"
                }`}
              >
                {String(song.numero).padStart(3, "0")}
              </p>
            ) : (
              <h1
                className={`min-w-0 truncate text-lg font-semibold leading-tight landscape-mobile:text-base ${
                  projectionStage ? "text-ink" : "text-white"
                }`}
              >
                Cantavi
              </h1>
            )}
          </div>
          {projectionStage && song && !songBlocked ? (
            <button
              type="button"
              onClick={() => presentRef.current?.()}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-pine px-3 text-xs font-semibold text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              <ProjectorIcon />
              Apresentar
            </button>
          ) : null}
          {song ? (
            <FavoriteButton
              variant="header"
              surface={projectionStage ? "paper" : "pine"}
              favorite={isFavorite}
              onToggle={() => toggleFavorite(song.id)}
            />
          ) : null}
          {songBlocked ? null : <SongPreviewToggle song={song} surface={projectionStage ? "paper" : "pine"} />}
          {song && !songBlocked ? (
            <SongPageHeaderMenu
              song={song}
              surface={projectionStage ? "paper" : "pine"}
              attached={!projectionStage}
              canManage={canManage}
              projectionStage={projectionStage}
              showInfo={Boolean(originalAuthor)}
              categoryReturn={categoryReturn}
              requestedView={requestedView}
              onOpenProjetor={() => setShowProjetorView(true)}
              onOpenMobileProjection={() => setShowMobileProjection(true)}
              onOpenDownload={() => setDownloadPanelOpen(true)}
              onOpenShareLyrics={() => setShareLyricsPanelOpen(true)}
              onFeedback={(message) => {
                setHeaderMenuFeedback(message);
                window.setTimeout(() => setHeaderMenuFeedback(""), 2800);
              }}
            />
          ) : null}
        </div>
      </header>

      {headerMenuFeedback ? (
        <p
          role="status"
          className="pointer-events-none absolute inset-x-4 top-[3.25rem] z-30 rounded-xl bg-ink/90 px-3 py-2 text-center text-xs font-medium text-white shadow-lg landscape-mobile:top-10"
        >
          {headerMenuFeedback}
        </p>
      ) : null}

      {songBlocked ? null : <SongPreview song={song} />}

      {showProjectionPanel ? (
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-2 sm:p-3">
          <SongProjection
            key={`${song.id}-${activeVoices ? "vozes" : "letra"}`}
            readOnly
            previewOnly
            presentRef={presentRef}
            backgroundFile={slideBackgroundFor(song.id)?.file || ""}
            backgroundCredit={slideBackgroundFor(song.id)?.photographer || ""}
            form={{
              titulo: song.titulo || "",
              grupo: song.grupo || "",
              autor: song.autor || "",
              letra: activeVoices && String(song.letraVozes || "").trim() ? song.letraVozes : (song.letra || ""),
              refrao: activeVoices && String(song.letraVozes || "").trim() ? "" : (song.refrao || ""),
              letraVozes: song.letraVozes || "",
              cronologica: Boolean(song.cronologica),
              refraoPrimeiro: Boolean(song.refraoPrimeiro),
            }}
          />
        </div>
      ) : (
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <ThemeBackground>
        {status === "loading" ? (
          <div className="space-y-3 p-5" aria-hidden>
            <div className="h-4 w-2/3 animate-pulse rounded bg-paper" />
            <div className="h-28 animate-pulse rounded-xl bg-paper" />
          </div>
        ) : status === "missing" ? (
          <div className="px-6 py-16 text-center">
            <p className="text-base font-medium">{t("Música não encontrada")}</p>
            <Link to="/catalog" className="mt-3 inline-block text-sm font-medium text-pine hover:underline">
              {t("Voltar à lista")}
            </Link>
          </div>
        ) : status === "error" ? (
          <p className="px-4 py-10 text-center text-sm text-ink-soft">{t(error)}</p>
        ) : songBlocked ? (
          <div className="px-6 py-16 text-center">
            <p className="text-base font-medium">{t("Música indisponível neste horário")}</p>
            <p className="mx-auto mt-2 max-w-xs text-sm text-ink-soft">
              {t("Ela volta a aparecer quando o tema terminar.")}
            </p>
          </div>
        ) : (
          <Lyrics
            titulo={song.titulo}
            autor={getSongLyricAuthor(song)}
            ano={originalAuthor ? song.ano : ""}
            showTitleBlock={!metaInHeader}
            letra={song.letra}
            refrao={song.refrao}
            vozesLetra={song.vozesLetra}
            vozesRefrao={song.vozesRefrao}
            letraVozes={song.letraVozes}
            vozesArranjo={song.vozesArranjo}
            cifraLetra={cifraLetraView}
            cifraRefrao={cifraRefraoView}
            cronologica={Boolean(song.cronologica) && showChronological}
            refraoPrimeiro={Boolean(song.refraoPrimeiro)}
            showVoices={activeVoices}
            showChords={showChords && hasChords}
            fontSize={fontSize}
          />
        )}

        {error && status === "ready" ? (
          <p className="px-4 pb-4 text-sm text-danger">{error}</p>
        ) : null}
        {favoriteError ? (
          <p role="alert" className="px-4 pb-4 text-sm text-danger">
            {favoriteError}
          </p>
        ) : null}
        {isCurrentSong && playbackError ? (
          <p role="alert" className="px-4 pb-4 text-sm text-danger">{playbackError}</p>
        ) : null}
      </ThemeBackground>
      </div>
      )}

      {!showProjectionPanel && song && showChords && hasChords ? (
        <TransposeBar
          cifraLetra={song.cifraLetra}
          cifraRefrao={song.cifraRefrao}
          semitones={transpose}
          selectedKey={selectedKey}
          onChange={(nextSemitones, nextKey = "") => {
            setTranspose(nextSemitones);
            setSelectedKey(nextSemitones === 0 ? "" : nextKey);
          }}
        />
      ) : null}

      {showSongToolbar ? (
        <SongPageBottomBar
          toolbarRef={toolbarRef}
          activeMode={activeViewMode}
          optionsMenuOpen={optionsMenuOpen}
          onOptionsMenuToggle={() => setOptionsMenuOpen((current) => !current)}
          onOptionsMenuClose={() => setOptionsMenuOpen(false)}
          optionsMenuProps={{
            song,
            fontSize,
            fontLimits,
            onChangeFont: changeFont,
            showChronoInMenu,
            showChordsInMenu,
            chronoMenuLocked,
            chordsMenuLocked,
            showChronological,
            onChronologyChange: (next) => {
              setShowChronological(next);
              writeShowChronological(next);
            },
            canManage,
            serviceThemes: serviceWindow.themes,
            serviceThemeSchedule,
            onServiceThemeAction: (theme, included) => {
              serviceWindow.save({
                ...theme,
                songIds: included
                  ? theme.songIds.filter((id) => id !== Number(song.id))
                  : [...theme.songIds, Number(song.id)],
              });
            },
            hasVoices,
            activeVoices,
            lockLyricsToVoices,
            onToggleVoices: () => {
              setShowChords(false);
              setTranspose(0);
              setSelectedKey("");
              setShowVoices((current) => !current);
            },
            hasChords,
            chordsView: showChords && hasChords ? "cifra" : "letra",
            onChordsViewChange: (view) => {
              if (view === "cifra") {
                if (!canViewChords || !hasChords) return;
                setShowChords(true);
                setShowVoices(false);
                setTranspose(0);
                setSelectedKey("");
                return;
              }
              setShowChords(false);
              setTranspose(0);
              setSelectedKey("");
            },
            projectionStage: projectionStage || showMobileProjection,
            showProjetorView: showProjetorView || showMobileProjection,
            onOpenProjetor: () => {
              if (projectionStage) setShowProjetorView(true);
              else setShowMobileProjection(true);
            },
            onLeaveProjetor: () => {
              setShowProjetorView(false);
              setShowMobileProjection(false);
            },
          }}
        />
      ) : null}

      {downloadPanelOpen && song && status === "ready" && !songBlocked ? (
        <SongDownloadPanel
          song={song}
          canManage={canManage}
          onClose={() => setDownloadPanelOpen(false)}
          onFeedback={(message) => {
            setHeaderMenuFeedback(message);
            window.setTimeout(() => setHeaderMenuFeedback(""), 2800);
          }}
        />
      ) : null}

      {shareLyricsPanelOpen && song && status === "ready" && !songBlocked ? (
        <SongShareLyricsPanel
          song={song}
          onClose={() => setShareLyricsPanelOpen(false)}
          onFeedback={(message) => {
            setHeaderMenuFeedback(message);
            window.setTimeout(() => setHeaderMenuFeedback(""), 2800);
          }}
        />
      ) : null}

    </div>
  );
}

function ProjectorIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="11" rx="1.5" />
      <path d="M12 15v3.5" />
      <path d="M8 18.5h8" />
    </svg>
  );
}

