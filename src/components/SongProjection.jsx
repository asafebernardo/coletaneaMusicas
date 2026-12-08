import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { splitLyrics, stripRefrainLabel } from "@/components/Lyrics.jsx";
import { fileToJpegDataUrl, getProjectionImageUrl, listProjectionImages, saveProjectionImage } from "@/api/projectionImages.js";
import { WEB_LAYOUT_QUERY } from "@/lib/webLayout.js";

const SLIDE_THEMES = [
  { id: "dark", label: "Escuro", stage: "bg-neutral-950 text-white", accent: "text-emerald-300", muted: "text-white/60", swatch: "bg-neutral-950" },
  { id: "pine", label: "Verde", stage: "bg-pine text-white", accent: "text-emerald-200", muted: "text-white/70", swatch: "bg-pine" },
  { id: "midnight", label: "Azul", stage: "bg-slate-900 text-slate-50", accent: "text-sky-300", muted: "text-slate-300/70", swatch: "bg-slate-900" },
  { id: "warm", label: "Âmbar", stage: "bg-stone-900 text-amber-50", accent: "text-amber-300", muted: "text-amber-100/60", swatch: "bg-stone-900" },
  { id: "light", label: "Claro", stage: "bg-white text-neutral-900", accent: "text-pine", muted: "text-neutral-500", swatch: "bg-white" },
];

const FONT_SIZES = [
  { id: "sm", label: "Pequeno", editor: "text-xl", full: "text-3xl sm:text-5xl" },
  { id: "md", label: "Médio", editor: "text-2xl", full: "text-4xl sm:text-6xl" },
  { id: "lg", label: "Grande", editor: "text-3xl", full: "text-5xl sm:text-7xl" },
  { id: "xl", label: "Extra", editor: "text-4xl", full: "text-6xl sm:text-8xl" },
];

const LINE_OPTIONS = [
  { value: 0, label: "Estrofe" },
  { value: 2, label: "2 linhas" },
  { value: 4, label: "4 linhas" },
];

function songFromForm(form) {
  return {
    titulo: String(form.titulo ?? "").trim(),
    grupo: String(form.grupo ?? "").trim(),
    autor: String(form.autor ?? "").trim(),
    letra: String(form.letra ?? ""),
    refrao: String(form.refrao ?? ""),
    letraVozes: String(form.letraVozes ?? ""),
    cronologica: Boolean(form.cronologica),
    refraoPrimeiro: Boolean(form.refraoPrimeiro),
  };
}

function extractSongParts(song) {
  const embedded = splitLyrics(song.letra || "");
  const storedRefrao = stripRefrainLabel(song.refrao || "");
  const refrao = storedRefrao || stripRefrainLabel(embedded.refrao || "");
  const baseLetra = storedRefrao ? String(song.letra || "").trim() : embedded.letra;
  const fallbackLetra = baseLetra || String(song.letraVozes || "").trim();
  const verses = fallbackLetra
    ? fallbackLetra.replace(/\r\n/g, "\n").split(/\n{2,}/).map((chunk) => chunk.trim()).filter(Boolean)
    : [];
  return { verses, refrao };
}

function splitChunkByLines(text, maxLines) {
  const clean = String(text ?? "").replace(/\r\n/g, "\n").trim();
  if (!clean) return [];
  if (!maxLines || maxLines <= 0) return [clean];
  const lines = clean.split("\n").map((line) => line.trim()).filter(Boolean);
  if (lines.length <= maxLines) return [clean];
  const chunks = [];
  for (let index = 0; index < lines.length; index += maxLines) {
    chunks.push(lines.slice(index, index + maxLines).join("\n"));
  }
  return chunks;
}

function buildSlidesFromSong(song, options) {
  const { includeTitleSlide, repeatChorus, maxLinesPerSlide } = options;
  const { verses, refrao } = extractSongParts(song);
  const slides = [];
  let nextId = 1;

  if (includeTitleSlide && song.titulo) {
    slides.push({
      id: `slide-${nextId++}`,
      kind: "capa",
      label: "Capa",
      text: song.titulo,
      subtitle: [song.grupo, song.autor].filter(Boolean).join(" · "),
    });
  }

  const pushRefraoSlides = () => {
    if (!refrao) return;
    splitChunkByLines(refrao, maxLinesPerSlide).forEach((part, index, parts) => {
      slides.push({
        id: `slide-${nextId++}`,
        kind: "refrao",
        label: parts.length > 1 ? `Refrão (${index + 1}/${parts.length})` : "Refrão",
        text: part,
      });
    });
  };

  if (song.refraoPrimeiro && refrao) pushRefraoSlides();

  verses.forEach((verse, verseIndex) => {
    const parts = splitChunkByLines(verse, maxLinesPerSlide);
    parts.forEach((part, partIndex) => {
      const suffix = parts.length > 1 ? ` (${partIndex + 1}/${parts.length})` : "";
      slides.push({
        id: `slide-${nextId++}`,
        kind: "estrofe",
        label: `Estrofe ${verseIndex + 1}${suffix}`,
        text: part,
      });
    });
    if (repeatChorus && refrao) pushRefraoSlides();
    else if (!repeatChorus && !song.refraoPrimeiro && verseIndex === 0 && refrao) pushRefraoSlides();
  });

  if (verses.length === 0 && refrao && !song.refraoPrimeiro) pushRefraoSlides();

  if (slides.length === 0) {
    slides.push({
      id: `slide-${nextId++}`,
      kind: "estrofe",
      label: "Slide 1",
      text: song.titulo || "Adicione a letra para projetar",
    });
  }

  return slides;
}

function readPortraitPhone() {
  if (typeof window === "undefined") return false;
  return !window.matchMedia(WEB_LAYOUT_QUERY).matches && window.matchMedia("(orientation: portrait)").matches;
}

function releaseLandscape() {
  try {
    screen.orientation?.unlock?.();
  } catch {
    /* ignore */
  }
}

async function requestLandscapeStage(stage) {
  try {
    if (stage?.requestFullscreen) await stage.requestFullscreen();
  } catch {
    /* ignore */
  }
  if (window.matchMedia(WEB_LAYOUT_QUERY).matches) return;
  try {
    await screen.orientation?.lock?.("landscape");
  } catch {
    /* O navegador não girou a tela; o slide se acomoda na horizontal mesmo assim. */
  }
}

function createSlide(label, text, kind = "estrofe", subtitle = "", image = "") {
  return {
    id: `slide-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind,
    label,
    text,
    subtitle,
    image,
  };
}

export default function SongProjection({ form, readOnly = false, presentRef = null, presentationOnly = false, onClose = null, backgroundFile = "", backgroundCredit = "" }) {
  // Cópia da música no momento em que a aba abre. Os slides só alteram esta cópia.
  const [song] = useState(() => songFromForm(form));
  const [includeTitleSlide, setIncludeTitleSlide] = useState(true);
  const [repeatChorus, setRepeatChorus] = useState(() => song.cronologica);
  const [maxLinesPerSlide, setMaxLinesPerSlide] = useState(0);
  const [themeId, setThemeId] = useState(backgroundFile ? "photo" : "dark");
  const [fontSizeId, setFontSizeId] = useState("md");
  const [align, setAlign] = useState("center");
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [showFooter, setShowFooter] = useState(true);
  const [slides, setSlides] = useState(() => buildSlidesFromSong(song, {
    includeTitleSlide: true,
    repeatChorus: song.cronologica,
    maxLinesPerSlide: 0,
  }));
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [dragFrom, setDragFrom] = useState(null);
  const [presenting, setPresenting] = useState(presentationOnly);
  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const stageRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [portraitPhone, setPortraitPhone] = useState(readPortraitPhone);

  const activeSlide = slides[activeSlideIndex] ?? slides[0] ?? null;
  const photoTheme = {
    id: "photo",
    label: "Foto",
    stage: "bg-neutral-950 text-white",
    accent: "text-white",
    muted: "text-white/75",
    swatch: "bg-neutral-950",
  };
  const theme = themeId === "photo"
    ? photoTheme
    : (SLIDE_THEMES.find((item) => item.id === themeId) ?? SLIDE_THEMES[0]);
  const showPhoto = themeId === "photo" && Boolean(backgroundFile);
  const fontSize = FONT_SIZES.find((item) => item.id === fontSizeId) ?? FONT_SIZES[1];

  const regenerate = (custom = {}) => {
    const next = { includeTitleSlide, repeatChorus, maxLinesPerSlide, ...custom };
    setSlides(buildSlidesFromSong(song, next));
    setActiveSlideIndex(0);
  };

  const insertSlide = (slide, index) => {
    const at = Math.min(Math.max(index, 0), slides.length);
    setSlides((current) => {
      const next = [...current];
      next.splice(at, 0, slide);
      return next;
    });
    setActiveSlideIndex(at);
  };

  const addBlankSlide = () => {
    insertSlide(createSlide("Slide", ""), activeSlideIndex + 1);
  };

  const duplicateSlide = () => {
    if (!activeSlide) return;
    insertSlide(createSlide(activeSlide.label, activeSlide.text, activeSlide.kind, activeSlide.subtitle || "", activeSlide.image || ""), activeSlideIndex + 1);
  };

  const patchSlide = (index, updates) => {
    setSlides((current) => current.map((slide, slideIndex) => (
      slideIndex === index ? { ...slide, ...updates } : slide
    )));
  };

  const reorderSlides = (from, to) => {
    if (from == null || from === to || to < 0 || to >= slides.length) return;
    setSlides((current) => {
      const copy = [...current];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
    setActiveSlideIndex(to);
    setDragFrom(null);
  };

  const removeSlide = (indexToRemove) => {
    setSlides((current) => {
      if (current.length <= 1) return current;
      const next = current.filter((_, index) => index !== indexToRemove);
      setActiveSlideIndex((prev) => Math.min(prev, next.length - 1));
      return next;
    });
  };

  useEffect(() => {
    const portraitMedia = window.matchMedia("(orientation: portrait)");
    const webMedia = window.matchMedia(WEB_LAYOUT_QUERY);
    const sync = () => setPortraitPhone(!webMedia.matches && portraitMedia.matches);
    sync();
    portraitMedia.addEventListener("change", sync);
    webMedia.addEventListener("change", sync);
    return () => {
      portraitMedia.removeEventListener("change", sync);
      webMedia.removeEventListener("change", sync);
    };
  }, []);

  const openPresentation = () => {
    setPresenting(true);
    window.setTimeout(() => {
      requestLandscapeStage(stageRef.current);
    }, 20);
  };

  useImperativeHandle(presentRef, () => openPresentation, [presentRef]);

  useEffect(() => {
    if (!presentationOnly || !presenting) return undefined;
    const timeout = window.setTimeout(() => {
      requestLandscapeStage(stageRef.current);
    }, 20);
    return () => {
      window.clearTimeout(timeout);
      releaseLandscape();
    };
  }, [presentationOnly, presenting]);

  const closePresentation = () => {
    releaseLandscape();
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    setPresenting(false);
    if (presentationOnly) onCloseRef.current?.();
  };

  useEffect(() => {
    if (!presenting) return undefined;
    const onKey = (event) => {
      const field = event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLInputElement;
      if (field) return;
      if (event.key === " " && event.target instanceof HTMLButtonElement) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closePresentation();
      } else if (event.key === "ArrowRight" || event.key === " " || event.key === "PageDown") {
        event.preventDefault();
        setActiveSlideIndex((prev) => Math.min(prev + 1, Math.max(0, slides.length - 1)));
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        setActiveSlideIndex((prev) => Math.max(prev - 1, 0));
      } else if (event.key === "Home") {
        event.preventDefault();
        setActiveSlideIndex(0);
      } else if (event.key === "End") {
        event.preventDefault();
        setActiveSlideIndex(Math.max(0, slides.length - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [presenting, slides.length]);

  const aspectClass = aspectRatio === "16:9" ? "aspect-video" : "aspect-[4/3]";
  const rotateForLandscape = presenting && portraitPhone;

  return (
    <div
      className={presentationOnly ? "contents" : "flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-line bg-paper"}
      onInput={(event) => event.stopPropagation()}
    >
      {presentationOnly || readOnly ? null : (
      <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-line px-2 py-2">
        <ToolButton onClick={addBlankSlide}>Novo slide</ToolButton>
        <ToolButton onClick={duplicateSlide} disabled={!activeSlide}>Duplicar</ToolButton>
        <ToolButton onClick={() => removeSlide(activeSlideIndex)} disabled={slides.length <= 1}>Excluir</ToolButton>
        <ToolButton onClick={() => setImagePickerOpen(true)}>Imagem</ToolButton>
        <details className="relative">
          <summary className="flex h-8 cursor-pointer list-none items-center rounded-lg border border-line bg-card px-3 text-xs font-medium text-ink hover:bg-paper [&::-webkit-details-marker]:hidden">
            Da letra
          </summary>
          <div className="absolute left-0 top-9 z-20 w-72 space-y-3 rounded-xl border border-line bg-card p-3 shadow-xl">
            <label className="flex items-center gap-2 text-xs text-ink">
              <input type="checkbox" checked={includeTitleSlide} onChange={(event) => setIncludeTitleSlide(event.target.checked)} className="h-3.5 w-3.5 accent-pine" />
              Slide de capa com o título
            </label>
            <label className="flex items-center gap-2 text-xs text-ink">
              <input type="checkbox" checked={repeatChorus} onChange={(event) => setRepeatChorus(event.target.checked)} className="h-3.5 w-3.5 accent-pine" />
              Repetir o refrão depois de cada estrofe
            </label>
            <div className="flex flex-wrap gap-1.5">
              {LINE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={maxLinesPerSlide === option.value}
                  onClick={() => setMaxLinesPerSlide(option.value)}
                  className={`h-7 rounded-full px-2.5 text-[11px] font-medium ${maxLinesPerSlide === option.value ? "bg-pine text-white" : "border border-line text-ink-soft"}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => regenerate()} className="h-8 w-full rounded-full bg-pine text-xs font-semibold text-white hover:bg-pine-dark">
              Gerar de novo
            </button>
          </div>
        </details>
        <span aria-hidden className="mx-1 h-5 w-px bg-line" />
        <div className="flex items-center gap-1" role="group" aria-label="Cor do slide">
          {backgroundFile ? (
            <button
              type="button"
              aria-label="Foto"
              aria-pressed={themeId === "photo"}
              onClick={() => setThemeId("photo")}
              className={`h-5 w-5 rounded-full border bg-cover bg-center ${themeId === "photo" ? "ring-2 ring-pine ring-offset-2 ring-offset-paper" : "border-white/30"}`}
              style={{ backgroundImage: `url("${getProjectionImageUrl(backgroundFile)}")` }}
            />
          ) : null}
          {SLIDE_THEMES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.label}
              aria-pressed={themeId === item.id}
              onClick={() => setThemeId(item.id)}
              className={`h-5 w-5 rounded-full border ${item.swatch} ${themeId === item.id ? "ring-2 ring-pine ring-offset-2 ring-offset-paper" : "border-white/30"}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-1" role="group" aria-label="Tamanho do texto">
          {FONT_SIZES.map((size) => (
            <button
              key={size.id}
              type="button"
              aria-pressed={fontSizeId === size.id}
              onClick={() => setFontSizeId(size.id)}
              className={`h-8 rounded-lg px-2 text-xs font-medium ${fontSizeId === size.id ? "bg-pine text-white" : "text-ink-soft hover:bg-card hover:text-ink"}`}
            >
              {size.label}
            </button>
          ))}
        </div>
        <ToolButton onClick={() => setAlign((current) => (current === "center" ? "left" : "center"))}>
          {align === "center" ? "Centralizado" : "À esquerda"}
        </ToolButton>
        <ToolButton onClick={() => setAspectRatio((current) => (current === "16:9" ? "4:3" : "16:9"))}>{aspectRatio}</ToolButton>
        <ToolButton pressed={showFooter} onClick={() => setShowFooter((current) => !current)}>Rodapé</ToolButton>
        <button
          type="button"
          onClick={openPresentation}
          className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full bg-pine px-3 text-xs font-semibold text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
        >
          <ProjectorIcon />
          Apresentar
        </button>
      </div>
      )}

      {presentationOnly ? null : <div className="flex min-h-0 flex-1">
        <div className="flex w-40 shrink-0 flex-col border-r border-line bg-card/70">
          <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2" aria-label="Slides">
            {slides.map((slide, index) => {
              const selected = index === activeSlideIndex;
              return (
                <li key={slide.id}>
                  <button
                    type="button"
                    draggable={!readOnly}
                    aria-current={selected ? "true" : undefined}
                    onClick={() => setActiveSlideIndex(index)}
                    onDragStart={() => {
                      if (!readOnly) setDragFrom(index);
                    }}
                    onDragOver={(event) => {
                      if (!readOnly) event.preventDefault();
                    }}
                    onDrop={(event) => {
                      if (readOnly) return;
                      event.preventDefault();
                      reorderSlides(dragFrom, index);
                    }}
                    onDragEnd={() => setDragFrom(null)}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown") {
                        event.preventDefault();
                        setActiveSlideIndex(Math.min(index + 1, slides.length - 1));
                      } else if (event.key === "ArrowUp") {
                        event.preventDefault();
                        setActiveSlideIndex(Math.max(index - 1, 0));
                      } else if (event.key === "Delete" && !readOnly) {
                        event.preventDefault();
                        removeSlide(index);
                      }
                    }}
                    className={`flex w-full items-start gap-1.5 rounded-lg p-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${selected ? "bg-pine/15" : "hover:bg-paper"} ${dragFrom === index ? "opacity-50" : ""}`}
                  >
                    <span className={`w-4 shrink-0 pt-1 text-right text-[10px] font-semibold ${selected ? "text-pine" : "text-ink-soft"}`}>{index + 1}</span>
                    <SlideSurface slide={slide} theme={theme} aspectClass={aspectClass} showFooter={false} backgroundFile={showPhoto ? backgroundFile : ""} className="min-w-0 flex-1 shadow-sm" textClass="text-[0.45rem] leading-tight" />
                  </button>
                </li>
              );
            })}
          </ul>
          {readOnly ? null : (
            <button type="button" onClick={addBlankSlide} className="m-2 h-8 rounded-lg border border-dashed border-line text-xs font-medium text-ink-soft hover:border-pine hover:text-pine">
              + Novo
            </button>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col bg-neutral-900">
          <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto p-6">
            {activeSlide ? (
              <SlideSurface
                slide={activeSlide}
                theme={theme}
                aspectClass={`${aspectClass} w-full max-w-4xl`}
                showFooter={showFooter}
                counter={slides.length ? `${activeSlideIndex + 1} de ${slides.length}` : ""}
                align={align}
                textClass={fontSize.editor}
                editable={!readOnly}
                backgroundFile={showPhoto ? backgroundFile : ""}
                onTextChange={(text) => patchSlide(activeSlideIndex, { text })}
                onSubtitleChange={(subtitle) => patchSlide(activeSlideIndex, { subtitle })}
                className="shadow-2xl"
              />
            ) : null}
          </div>
          <div className="relative flex h-8 shrink-0 items-center px-4 text-[11px] text-white/50">
            <p className="max-w-[38%] truncate">
              {readOnly
                ? activeSlide?.label || ""
                : [activeSlide?.label, "arraste as miniaturas para reordenar"].filter(Boolean).join(" · ")}
            </p>
            {showPhoto && backgroundCredit ? (
              <p className="ml-auto max-w-[40%] truncate text-right">Foto de {backgroundCredit} no Pexels</p>
            ) : null}
            <p className="pointer-events-none absolute inset-x-0 text-center">
              {slides.length ? activeSlideIndex + 1 : 0} de {slides.length}
            </p>
          </div>
        </div>
      </div>}

      {presenting && activeSlide ? (
        <div
          ref={stageRef}
          role="dialog"
          aria-modal="true"
          aria-label="Projeção"
          className={`fixed inset-0 z-[80] overflow-hidden ${theme.stage}`}
          onClick={() => setActiveSlideIndex((prev) => (prev < slides.length - 1 ? prev + 1 : prev))}
        >
          <div
            className={rotateForLandscape ? "absolute left-1/2 top-1/2 flex" : "absolute inset-0 flex"}
            style={rotateForLandscape ? { width: "100dvh", height: "100dvw", transform: "translate(-50%, -50%) rotate(90deg)" } : undefined}
          >
            {showPhoto && !activeSlide.image ? (
              <>
                <img src={getProjectionImageUrl(backgroundFile)} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
                <div className="pointer-events-none absolute inset-0 bg-black/55" />
              </>
            ) : null}
            {activeSlide.image ? (
              <img src={getProjectionImageUrl(activeSlide.image)} alt="" className="pointer-events-none absolute inset-0 m-auto max-h-full max-w-full object-contain" />
            ) : null}
            <div className={`relative mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-10 ${showPhoto ? "drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]" : ""} ${align === "center" ? "items-center text-center" : "items-start text-left"}`}>
              {activeSlide.text ? <p className={`whitespace-pre-wrap font-medium leading-tight ${fontSize.full}`}>{activeSlide.text}</p> : null}
              {activeSlide.subtitle ? <p className={`mt-4 text-xl ${theme.muted}`}>{activeSlide.subtitle}</p> : null}
            </div>
            {showFooter ? (
              <div className={`pointer-events-none absolute inset-x-0 bottom-6 text-center text-sm ${theme.muted}`}>
                <p>{activeSlideIndex + 1} de {slides.length}</p>
              </div>
            ) : null}
          </div>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              closePresentation();
            }}
            className="absolute right-4 top-4 z-10 h-8 rounded-full border border-current/30 px-3 text-xs font-semibold"
          >
            Sair
          </button>
          {rotateForLandscape ? (
            <p className="pointer-events-none absolute inset-x-0 bottom-6 z-10 text-center text-sm">Gire o celular</p>
          ) : null}
        </div>
      ) : null}
      {imagePickerOpen && !readOnly ? (
        <ProjectionImagePicker
          currentFile={activeSlide?.image || ""}
          onClose={() => setImagePickerOpen(false)}
          onChoose={(file) => {
            insertSlide(createSlide("Imagem", "", "imagem", "", file), activeSlideIndex + 1);
            setImagePickerOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}

function ToolButton({ children, onClick, disabled = false, pressed = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed || undefined}
      className={`h-8 rounded-lg px-2.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-40 ${
        pressed ? "bg-pine text-white" : "border border-line bg-card text-ink hover:bg-paper"
      }`}
    >
      {children}
    </button>
  );
}

const IMAGES_PER_PAGE = 20;

function ProjectionImagePicker({ currentFile, onChoose, onClose }) {
  const inputRef = useRef(null);
  const [images, setImages] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(images.length / IMAGES_PER_PAGE));
  const visible = images.slice(page * IMAGES_PER_PAGE, page * IMAGES_PER_PAGE + IMAGES_PER_PAGE);

  useEffect(() => {
    let active = true;
    listProjectionImages()
      .then((next) => {
        if (!active) return;
        setImages(next);
        const index = next.findIndex((item) => item.file === currentFile);
        setPage(index < 0 ? 0 : Math.floor(index / IMAGES_PER_PAGE));
        setStatus("ready");
      })
      .catch(() => {
        if (!active) return;
        setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [currentFile]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    try {
      const dataUrl = await fileToJpegDataUrl(file);
      const saved = await saveProjectionImage(dataUrl);
      if (!saved?.file) throw new Error("imagem_invalida");
      onChoose(saved.file);
    } catch {
      setError("Não foi possível salvar essa imagem.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="projection-images-title"
        className="flex max-h-[min(40rem,100%)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <h3 id="projection-images-title" className="text-base font-semibold text-ink">Selecionar</h3>
          <div className="flex items-center gap-2">
            <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={upload} />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-8 items-center rounded-full bg-pine px-3 text-xs font-semibold text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              Enviar imagem
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 items-center rounded-full border border-line px-3 text-xs font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              Fechar
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {error ? <p className="mb-3 text-sm text-danger">{error}</p> : null}
          {status === "loading" ? <p className="text-sm text-ink-soft">Carregando…</p> : null}
          {status === "error" ? <p className="text-sm text-danger">Não foi possível carregar as imagens de projeção.</p> : null}
          {status === "ready" && images.length === 0 ? <p className="text-sm text-ink-soft">Nenhuma imagem de projeção salva.</p> : null}
          {status === "ready" && images.length > 0 ? (
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-5" role="listbox" aria-label="Selecionar imagem de projeção">
              {visible.map((image) => {
                const selected = image.file === currentFile;
                return (
                  <button
                    key={image.file}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    aria-label="Imagem salva"
                    onClick={() => onChoose(image.file)}
                    className={`aspect-square overflow-hidden rounded-lg border bg-paper p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                      selected ? "border-pine ring-2 ring-pine" : "border-line hover:border-pine/50"
                    }`}
                  >
                    <img src={getProjectionImageUrl(image.file)} alt="" className="h-full w-full object-contain" />
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
        {images.length > 0 ? (
          <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(0, current - 1))}
              disabled={page === 0}
              className={`inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                page === 0 ? "border-line text-ink-soft opacity-40" : "border-line text-ink hover:bg-paper"
              }`}
            >
              Anterior
            </button>
            <p className="text-sm text-ink-soft">{page + 1} de {pageCount}</p>
            <button
              type="button"
              onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}
              disabled={page >= pageCount - 1}
              className={`inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                page >= pageCount - 1 ? "border-line text-ink-soft opacity-40" : "border-line text-ink hover:bg-paper"
              }`}
            >
              Próxima
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function SlideSurface({
  slide,
  theme,
  aspectClass,
  showFooter,
  footer,
  counter = "",
  align = "center",
  textClass = "",
  editable = false,
  backgroundFile = "",
  onTextChange,
  onSubtitleChange,
  className = "",
}) {
  const imageSlide = slide.kind === "imagem" && slide.image;
  const photo = Boolean(backgroundFile) && !slide.image;
  return (
    <div className={`relative flex flex-col overflow-hidden rounded-md ${aspectClass} ${theme.stage} ${className}`}>
      {photo ? (
        <>
          <img src={getProjectionImageUrl(backgroundFile)} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
          <div className="pointer-events-none absolute inset-0 bg-black/55" />
        </>
      ) : null}
      {slide.image ? (
        <img src={getProjectionImageUrl(slide.image)} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-contain" />
      ) : null}
      <div className={`relative flex min-h-0 flex-1 flex-col justify-center px-[7%] py-[8%] ${photo ? "drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]" : ""} ${align === "center" ? "items-center text-center" : "items-start text-left"}`}>
        {imageSlide && !slide.text ? null : editable ? (
          <SlideText
            value={slide.text}
            placeholder="Clique para digitar"
            className={`w-full font-medium leading-snug ${textClass}`}
            onChange={onTextChange}
          />
        ) : (
          <p className={`line-clamp-6 w-full whitespace-pre-wrap font-medium ${textClass}`}>{slide.text}</p>
        )}
        {editable && slide.kind === "capa" ? (
          <SlideText
            value={slide.subtitle || ""}
            placeholder="Subtítulo"
            className={`mt-2 w-full text-sm ${theme.muted}`}
            onChange={onSubtitleChange}
          />
        ) : slide.subtitle && !editable ? (
          <p className={`mt-1 line-clamp-1 w-full text-[0.55rem] ${theme.muted}`}>{slide.subtitle}</p>
        ) : null}
      </div>
      {showFooter ? (
        <div className={`relative shrink-0 px-2 pb-1 text-[0.5rem] ${theme.muted}`}>
          {footer ? <p className={`truncate ${counter ? "max-w-[46%]" : ""}`}>{footer}</p> : null}
          {counter ? <p className="pointer-events-none absolute inset-x-0 bottom-1 text-center">{counter}</p> : null}
        </div>
      ) : null}
    </div>
  );
}

function SlideText({ value, onChange, className, placeholder }) {
  const ref = useRef(null);
  const focused = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || focused.current) return;
    if (node.innerText !== value) node.innerText = value;
  }, [value]);

  return (
    <div
      ref={ref}
      role="textbox"
      aria-multiline="true"
      aria-label={placeholder}
      data-placeholder={placeholder}
      contentEditable
      suppressContentEditableWarning
      className={`whitespace-pre-wrap rounded-sm outline-none empty:before:text-current empty:before:opacity-40 empty:before:content-[attr(data-placeholder)] focus:outline focus:outline-1 focus:outline-dashed focus:outline-current/50 ${className}`}
      onFocus={() => {
        focused.current = true;
      }}
      onBlur={(event) => {
        focused.current = false;
        onChange(event.currentTarget.innerText.replace(/\n$/, ""));
      }}
      onInput={(event) => onChange(event.currentTarget.innerText.replace(/\n$/, ""))}
      onPaste={(event) => {
        event.preventDefault();
        const text = event.clipboardData.getData("text/plain");
        const selection = window.getSelection();
        if (!selection?.rangeCount) return;
        selection.deleteFromDocument();
        selection.getRangeAt(0).insertNode(document.createTextNode(text));
        selection.collapseToEnd();
        onChange(event.currentTarget.innerText.replace(/\n$/, ""));
      }}
    />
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
