import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { getAudioUrl, getCoverUrl, useSongCatalog } from "@/api/songs.js";
import AlbumCover from "@/components/AlbumCover.jsx";
import ChordEditor from "@/components/ChordEditor.jsx";
import FieldHint from "@/components/FieldHint.jsx";
import { splitLyrics } from "@/components/Lyrics.jsx";
import LyricEditor from "@/components/LyricEditor.jsx";
import SongProjection from "@/components/SongProjection.jsx";
import VocalArrangementEditor from "@/components/VocalArrangementEditor.jsx";
import { packChordLines, syncChordLines } from "@/lib/chords.js";
import { isLocalhost } from "@/lib/localhost.js";
import { slideBackgroundFor } from "@/lib/slideBackgrounds.js";
import { useSongThemes } from "@/lib/songThemes.js";
import { getSongLyricAuthor, getSongPerformer } from "@/lib/songs.js";
import { buildFullSongLyrics, hasMarkedVoices, packLyrics, packVoiceColumns } from "@/lib/voices.js";

export const emptySongForm = {
  titulo: "",
  autor: "",
  grupo: "",
  album: "",
  ano: "",
  anoPrevia: "",
  observacoes: "",
  temaIds: [],
  audioArquivo: "",
  audioNome: "",
  audioDataUrl: "",
  removeAudio: false,
  capaArquivo: "",
  capaNome: "",
  capaDataUrl: "",
  removeCapa: false,
  letra: "",
  refrao: "",
  cronologica: false,
  refraoPrimeiro: false,
  somenteVozes: false,
  vozesLetra: [],
  vozesRefrao: [],
  vozesTextoLetra: "",
  vozesMarcasLetra: [],
  vozesTextoRefrao: "",
  vozesMarcasRefrao: [],
  letraVozes: "",
  vozesArranjo: [],
  cifraLetra: [],
  cifraRefrao: [],
};

export function songFieldsFrom(song) {
  const embedded = splitLyrics(song.letra || "");
  const storedRefrao = String(song.refrao ?? "").trim();
  const refrao = storedRefrao || embedded.refrao;
  const letra = storedRefrao ? song.letra || "" : embedded.letra;
  const cronologica = Boolean(song.cronologica) && Boolean(refrao);
  const refraoPrimeiro = Boolean(song.refraoPrimeiro) && Boolean(refrao);
  const vozesLetra = Array.isArray(song.vozesLetra) ? song.vozesLetra : [];
  const vozesRefrao = Array.isArray(song.vozesRefrao) ? song.vozesRefrao : [];
  const storedLetraVozes = String(song.letraVozes ?? "").trim();
  const storedVozesArranjo = Array.isArray(song.vozesArranjo) ? song.vozesArranjo : [];
  const hasLegacyVoices = hasMarkedVoices(vozesLetra) || hasMarkedVoices(vozesRefrao);
  const built = hasLegacyVoices
    ? buildFullSongLyrics({ letra, refrao, vozesLetra, vozesRefrao, cronologica, refraoPrimeiro })
    : { text: "", marks: [] };
  const storedColumns = song.vozesTextoLetra != null || song.vozesTextoRefrao != null;
  const voiceColumns = storedColumns
    ? packVoiceColumns({
        verseText: song.vozesTextoLetra,
        verseMarks: song.vozesMarcasLetra,
        refrainText: song.vozesTextoRefrao,
        refrainMarks: song.vozesMarcasRefrao,
      })
    : null;
  const letraVozes = voiceColumns ? voiceColumns.text : storedLetraVozes || built.text;
  const vozesArranjo = voiceColumns ? voiceColumns.marks : storedLetraVozes ? storedVozesArranjo : built.marks;
  const somenteVozes = Boolean(song.somenteVozes) && (Boolean(letraVozes) || hasMarkedVoices(vozesArranjo));

  return {
    titulo: song.titulo || "",
    autor: getSongLyricAuthor(song),
    grupo: getSongPerformer(song),
    album: song.album || "",
    ano: song.ano || "",
    anoPrevia: song.anoPrevia || "",
    observacoes: song.observacoes || "",
    audioArquivo: song.audioArquivo || "",
    audioNome: song.audioNome || "",
    audioDataUrl: "",
    removeAudio: false,
    capaArquivo: song.capaArquivo || "",
    capaNome: song.capaNome || song.capaArquivo || "",
    capaDataUrl: "",
    removeCapa: false,
    letra,
    refrao,
    cronologica,
    refraoPrimeiro,
    somenteVozes,
    vozesLetra,
    vozesRefrao,
    vozesTextoLetra: voiceColumns ? voiceColumns.verseText : letraVozes,
    vozesMarcasLetra: voiceColumns ? voiceColumns.verseMarks : vozesArranjo,
    vozesTextoRefrao: voiceColumns ? voiceColumns.refrainText : "",
    vozesMarcasRefrao: voiceColumns ? voiceColumns.refrainMarks : [],
    letraVozes,
    vozesArranjo,
    cifraLetra: syncChordLines(letra, song.cifraLetra),
    cifraRefrao: syncChordLines(refrao, song.cifraRefrao),
    fundoSlide: slideBackgroundFor(song.id)?.file || "",
    fundoCredito: slideBackgroundFor(song.id)?.photographer || "",
  };
}

export function songPayloadFrom(form) {
  const voices = packVoiceColumns({
    verseText: form.vozesTextoLetra,
    verseMarks: form.vozesMarcasLetra,
    refrainText: form.vozesTextoRefrao,
    refrainMarks: form.vozesMarcasRefrao,
  });
  const baseLetra = form.letra.trim() ? form.letra : voices.text;
  const letraPack = packLyrics(baseLetra, []);
  const refraoPack = packLyrics(form.refrao, []);
  const hasArranjoVoices = Boolean(voices.text);
  return {
    titulo: form.titulo.trim(),
    autor: form.autor,
    grupo: form.grupo,
    album: form.album,
    ano: form.ano,
    anoPrevia: form.anoPrevia,
    observacoes: form.observacoes,
    audioDataUrl: form.audioDataUrl || undefined,
    audioNome: form.audioNome || undefined,
    removeAudio: Boolean(form.removeAudio),
    capaDataUrl: form.capaDataUrl || undefined,
    capaNome: form.capaNome || undefined,
    removeCapa: Boolean(form.removeCapa),
    letra: letraPack.text,
    refrao: refraoPack.text,
    cronologica: Boolean(form.cronologica) && Boolean(refraoPack.text),
    refraoPrimeiro: Boolean(form.refraoPrimeiro) && Boolean(refraoPack.text),
    somenteVozes: Boolean(form.somenteVozes) && hasArranjoVoices,
    vozesLetra: [],
    vozesRefrao: [],
    vozesTextoLetra: voices.verseText,
    vozesMarcasLetra: voices.verseMarks,
    vozesTextoRefrao: voices.refrainText,
    vozesMarcasRefrao: voices.refrainMarks,
    letraVozes: hasArranjoVoices ? voices.text : "",
    vozesArranjo: hasArranjoVoices ? voices.marks : [],
    cifraLetra: syncChordLines(letraPack.text, packChordLines(baseLetra, form.cifraLetra)),
    cifraRefrao: syncChordLines(refraoPack.text, packChordLines(form.refrao, form.cifraRefrao)),
  };
}

const TABS = [
  { id: "info", label: "Informações", Icon: InfoTabIcon },
  { id: "letra", label: "Letra", Icon: LyricTabIcon },
  { id: "arranjo", label: "Vozes", Icon: VoicesTabIcon },
  { id: "cifra", label: "Cifra", Icon: ChordTabIcon },
  { id: "projecao", label: "Projeção", Icon: ProjectionTabIcon },
];

export function SongFormTabs({ tab, onTabChange, className = "" }) {
  const visibleTabs = isLocalhost() ? TABS : TABS.filter(({ id }) => id !== "projecao");
  return (
    <div className={`flex items-end gap-1 ${className}`} role="tablist" aria-label="Conteúdo da música">
      {visibleTabs.map(({ id, label, Icon }) => {
        const selected = tab === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={selected}
            className={`inline-flex h-9 min-w-0 items-center gap-1.5 rounded-t-lg px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
              selected
                ? "relative z-10 -mb-px border-x border-t border-line bg-card text-ink"
                : "text-ink-soft hover:bg-card/70 hover:text-ink"
            }`}
            onClick={() => onTabChange(id)}
          >
            <Icon />
            <span className="truncate">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

function InfoTabIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 3.5h7.5L19 8v12.5H7Z" />
      <path d="M14.5 3.5V8H19" />
      <path d="M10 12h5" />
      <path d="M10 16h5" />
    </svg>
  );
}

function LyricTabIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 17a2 2 0 1 1-1.8-2" />
      <path d="M9 15V5.5L18 4v9" />
      <path d="M18 13a2 2 0 1 1-1.8-2" />
    </svg>
  );
}

function VoicesTabIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="8" r="2.25" />
      <circle cx="16" cy="8" r="2.25" />
      <path d="M4.5 19c.6-2.6 2.2-4 3.5-4s2.9 1.4 3.5 4" />
      <path d="M12.5 19c.6-2.6 2.2-4 3.5-4s2.9 1.4 3.5 4" />
    </svg>
  );
}

function ChordTabIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 4 7.5 20" />
      <path d="M16.5 4 15 20" />
      <path d="M4.5 9h15" />
      <path d="M4 15.5h15" />
    </svg>
  );
}

function ProjectionTabIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="11" rx="1.5" />
      <path d="M12 15v3.5" />
      <path d="M8 18.5h8" />
    </svg>
  );
}

export default function SongFormFields({ form, setForm, setError, readOnly = false, tab, onTabChange, showTabs = true }) {
  const [localTab, setLocalTab] = useState("info");
  const contentTab = tab ?? localTab;
  const setContentTab = onTabChange ?? setLocalTab;
  const audioInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const { songs } = useSongCatalog();
  const { themes: songThemes, canManage: canManageThemes } = useSongThemes();
  const savedCovers = useMemo(() => {
    const byFile = new Map();
    for (const song of songs) {
      const file = String(song.capaArquivo ?? "").trim();
      if (!file || byFile.has(file)) continue;
      byFile.set(file, {
        file,
        nome: String(song.capaNome ?? "").trim() || "Capa cadastrada",
      });
    }
    return [...byFile.values()].sort((a, b) => a.file.localeCompare(b.file, "pt-BR"));
  }, [songs]);

  const patch = (updates) => setForm((current) => ({ ...current, ...updates }));
  const toggleTheme = (themeId) => {
    setForm((current) => {
      const selected = Array.isArray(current.temaIds) ? current.temaIds : [];
      const temaIds = selected.includes(themeId)
        ? selected.filter((id) => id !== themeId)
        : [...selected, themeId];
      return { ...current, temaIds };
    });
  };

  const handleAudioChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;
      patch({ audioDataUrl: dataUrl, audioNome: file.name, removeAudio: false });
    };
    reader.readAsDataURL(file);
  };

  const handleCoverChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError?.("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError?.("Selecione uma imagem JPG, PNG ou WebP.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError?.("A imagem deve ter no máximo 10 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError?.("Não foi possível ler a imagem selecionada.");
        return;
      }
      const image = new Image();
      image.onload = () => {
        const side = Math.min(image.naturalWidth, image.naturalHeight);
        if (!side) {
          setError?.("A imagem selecionada é inválida.");
          return;
        }
        const canvas = document.createElement("canvas");
        canvas.width = 800;
        canvas.height = 800;
        const context = canvas.getContext("2d");
        if (!context) {
          setError?.("Não foi possível preparar a capa.");
          return;
        }
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(
          image,
          (image.naturalWidth - side) / 2,
          (image.naturalHeight - side) / 2,
          side,
          side,
          0,
          0,
          800,
          800,
        );
        patch({ capaDataUrl: canvas.toDataURL("image/jpeg", 0.88), capaNome: file.name, removeCapa: false });
      };
      image.onerror = () => setError?.("Não foi possível abrir a imagem selecionada.");
      image.src = reader.result;
    };
    reader.onerror = () => setError?.("Não foi possível ler a imagem selecionada.");
    reader.readAsDataURL(file);
  };

  const chooseSavedCover = async (cover) => {
    if (cover.file === form.capaArquivo && !form.capaDataUrl) {
      if (form.removeCapa) patch({ removeCapa: false });
      return;
    }
    setError?.("");
    try {
      const response = await fetch(getCoverUrl(cover.file));
      if (!response.ok) throw new Error("capa_indisponivel");
      const blob = await response.blob();
      const dataUrl = await coverBlobToJpegDataUrl(blob);
      patch({ capaDataUrl: dataUrl, capaNome: cover.nome, removeCapa: false });
    } catch {
      setError?.("Não foi possível usar essa capa.");
    }
  };

  return (
    <div className={contentTab === "projecao" ? "flex min-h-0 flex-1 flex-col" : contentTab === "info" ? "space-y-4 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:space-y-0" : "space-y-4"}>
      {showTabs ? <SongFormTabs tab={contentTab} onTabChange={setContentTab} /> : null}

      {contentTab === "letra" ? (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <div className="min-w-0 space-y-1.5">
            <p className="text-xs font-medium text-ink-soft">Letra</p>
            <LyricEditor
              label="Letra"
              text={form.letra}
              marks={[]}
              showVoiceTools={false}
              readOnly={readOnly}
              placeholder={"Primeira estrofe\n\nSegunda estrofe"}
              minClass="min-h-48"
              onChange={({ text }) => patch({ letra: text, cifraLetra: syncChordLines(text, form.cifraLetra) })}
            />
          </div>
          <div className="min-w-0 space-y-3">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-ink-soft">Refrão</p>
              <LyricEditor
                label="Texto do refrão"
                text={form.refrao}
                marks={[]}
                showVoiceTools={false}
                readOnly={readOnly}
                placeholder="Texto do refrão"
                italic
                minClass="min-h-48"
                onChange={({ text }) => patch({ refrao: text, cifraRefrao: syncChordLines(text, form.cifraRefrao) })}
              />
            </div>
            {form.refrao.trim() ? (
              <>
                <CheckField
                  checked={form.refraoPrimeiro}
                  disabled={readOnly}
                  label="Refrão primeiro"
                  description="O refrão fica no topo desta música. Com a ordem cronológica, ele também se repete depois de cada estrofe."
                  onChange={(refraoPrimeiro) => patch({ refraoPrimeiro })}
                />
                <CheckField
                  checked={form.cronologica}
                  disabled={readOnly}
                  label="Ordem cronológica"
                  description="Permite repetir o refrão depois de cada estrofe. Marcar aqui não liga a cronologia de quem está lendo."
                  onChange={(cronologica) => patch({ cronologica })}
                />
              </>
            ) : null}
          </div>
        </div>
      ) : contentTab === "arranjo" ? (
        <VocalArrangementEditor
          verseText={form.vozesTextoLetra}
          verseMarks={form.vozesMarcasLetra}
          refrainText={form.vozesTextoRefrao}
          refrainMarks={form.vozesMarcasRefrao}
          somenteVozes={form.somenteVozes}
          readOnly={readOnly}
          onChange={(next) => {
            const voices = packVoiceColumns(next);
            patch({
              vozesTextoLetra: next.verseText,
              vozesMarcasLetra: next.verseMarks,
              vozesTextoRefrao: next.refrainText,
              vozesMarcasRefrao: next.refrainMarks,
              letraVozes: voices.text,
              vozesArranjo: voices.marks,
            });
          }}
          onSomenteVozesChange={(somenteVozes) => patch({ somenteVozes })}
        />
      ) : contentTab === "cifra" ? (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <div className="min-w-0 space-y-1.5">
            <FieldName hint="Digite acordes acima de cada linha (C, Dm, F#m7, G7(9), C/E…). Use espaços para alinhar. Na leitura, dá para mudar o tom da cifra.">
              Cifra da letra
            </FieldName>
            <ChordEditor
              label="Cifra da letra"
              text={form.letra}
              chords={form.cifraLetra}
              readOnly={readOnly}
              onChange={(cifraLetra) => patch({ cifraLetra })}
            />
          </div>
          <div className="min-w-0 space-y-1.5">
            <p className="text-xs font-medium text-ink-soft">Cifra do refrão</p>
            <ChordEditor
              label="Cifra do refrão"
              text={form.refrao}
              chords={form.cifraRefrao}
              italic
              readOnly={readOnly}
              emptyHint="Escreva o refrão na aba Letra para cifrar aqui."
              onChange={(cifraRefrao) => patch({ cifraRefrao })}
            />
          </div>
        </div>
      ) : contentTab === "projecao" ? (
        <SongProjection form={form} backgroundFile={form.fundoSlide || ""} backgroundCredit={form.fundoCredito || ""} />
      ) : (
        <InfoFields
          form={form}
          readOnly={readOnly}
          onField={(field) => (event) => patch({ [field]: event.target.value })}
          audioInputRef={audioInputRef}
          coverInputRef={coverInputRef}
          onAudioChange={handleAudioChange}
          onCoverChange={handleCoverChange}
          onClearAudio={() => patch({ audioDataUrl: "", audioNome: "", removeAudio: true })}
          onClearCover={() => patch({ capaDataUrl: "", capaNome: "", removeCapa: true })}
          savedCovers={savedCovers}
          currentCoverFile={!form.removeCapa && !form.capaDataUrl ? form.capaArquivo : ""}
          onChooseSavedCover={chooseSavedCover}
          songThemes={songThemes}
          canManageThemes={canManageThemes}
          onToggleTheme={toggleTheme}
        />
      )}
    </div>
  );
}

function InfoFields({
  form,
  readOnly,
  onField,
  audioInputRef,
  coverInputRef,
  onAudioChange,
  onCoverChange,
  onClearAudio,
  onClearCover,
  savedCovers,
  currentCoverFile,
  onChooseSavedCover,
  songThemes,
  canManageThemes,
  onToggleTheme,
}) {
  const [coverPickerOpen, setCoverPickerOpen] = useState(false);
  const yearInputRef = useDigitInput(true);
  const hasCover = Boolean(form.capaDataUrl || (form.capaArquivo && !form.removeCapa));
  const hasAudio = Boolean(form.audioDataUrl || (form.audioArquivo && !form.removeAudio));
  const selectedThemeIds = Array.isArray(form.temaIds) ? form.temaIds : [];
  const themes = Array.isArray(songThemes) ? songThemes : [];
  return (
    <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-2 lg:overflow-hidden">
      <div className="min-w-0 space-y-4 lg:min-h-0 lg:overflow-y-auto">
      <div className="space-y-4">
        <TitleField value={form.titulo} onChange={onField("titulo")} readOnly={readOnly} />
        <fieldset className="space-y-3 rounded-xl border border-line p-3">
          <legend className="w-fit px-1">
            <FieldName hint="Esses dados podem ser preenchidos livremente, sem cadastro prévio de opções.">Letra e composição</FieldName>
          </legend>
          <LabeledInput label="Autor da letra" hint="Quem escreveu a letra da música." value={form.autor} onChange={onField("autor")} readOnly={readOnly} />
          <LabeledInput label="Ano" hint="Ano em que a música foi lançada." value={form.ano} onChange={onField("ano")} readOnly={readOnly} maxLength={4} numeric />
        </fieldset>
      </div>
      <div className="space-y-3">
        <p className="text-xs font-medium text-ink-soft">Gravação e prévia</p>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-ink-soft">Grupo/Banda</span>
          <WrapField placeholder="Nome do grupo, banda ou cantor" value={form.grupo} onChange={onField("grupo")} maxLength={200} readOnly={readOnly} />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-ink-soft">Álbum do grupo/banda</span>
          <WrapField placeholder="Álbum em que o grupo, banda ou cantor lançou a gravação" value={form.album} onChange={onField("album")} maxLength={200} readOnly={readOnly} />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-ink-soft">Ano da prévia</span>
          <input
            ref={yearInputRef}
            className="h-11 w-full rounded-xl border border-line bg-paper px-3 text-ink outline-none ring-pine focus:ring-2 read-only:opacity-70"
            inputMode="numeric"
            maxLength={4}
            value={form.anoPrevia}
            onChange={(event) => {
              keepDigits(event);
              onField("anoPrevia")(event);
            }}
            placeholder="Informe o ano da gravação"
            readOnly={readOnly}
          />
        </label>
      </div>
      </div>
      <div className="min-w-0 space-y-4 lg:min-h-0 lg:overflow-y-auto">
      <div className="space-y-2 rounded-xl border border-line p-3">
          <FieldName hint="JPG, PNG ou WebP até 10 MB. A imagem será recortada ao centro para ficar quadrada.">
            Capa do álbum do grupo/banda
          </FieldName>
          <div className="flex items-center gap-3">
            <AlbumCover
              src={form.capaDataUrl || (form.capaArquivo && !form.removeCapa ? getCoverUrl(form.capaArquivo) : "")}
              title={form.album || form.titulo}
              className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-line"
            />
            <div className="min-w-0 flex-1">
              <input ref={coverInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onCoverChange} />
              {hasCover ? (
                <>
                  <p className="truncate text-sm font-medium text-ink">{form.capaNome || "Capa cadastrada"}</p>
                  {readOnly ? null : (
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button type="button" onClick={() => coverInputRef.current?.click()} className="inline-flex h-8 items-center rounded-full border border-line bg-card px-3 text-xs font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine">
                        Trocar capa
                      </button>
                      <button
                        type="button"
                        aria-haspopup="dialog"
                        onClick={() => setCoverPickerOpen(true)}
                        className="inline-flex h-8 items-center rounded-full border border-line bg-card px-3 text-xs font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                      >
                        Selecionar
                      </button>
                      <button type="button" onClick={onClearCover} className="inline-flex h-8 items-center rounded-full border border-line bg-card px-3 text-xs font-medium text-danger hover:bg-danger-soft">
                        Remover
                      </button>
                    </div>
                  )}
                </>
              ) : readOnly ? (
                <p className="text-sm text-ink-soft">Sem capa</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => coverInputRef.current?.click()} className="inline-flex min-h-10 items-center rounded-xl border border-dashed border-line px-3 text-sm text-ink-soft hover:border-pine/50 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine">
                    Enviar capa
                  </button>
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setCoverPickerOpen(true)}
                    className="inline-flex min-h-10 items-center rounded-xl border border-dashed border-line px-3 text-sm text-ink-soft hover:border-pine/50 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                  >
                    Selecionar
                  </button>
                </div>
              )}
            </div>
          </div>
          {coverPickerOpen && !readOnly ? (
            <SavedCoverPicker
              covers={savedCovers}
              currentFile={currentCoverFile}
              onClose={() => setCoverPickerOpen(false)}
              onChoose={(cover) => {
                setCoverPickerOpen(false);
                onChooseSavedCover(cover);
              }}
            />
          ) : null}
        </div>
      <div className="space-y-1.5">
          <span className="block text-xs font-medium text-ink-soft">Prévia da música (MP3 / MPEG / Áudio)</span>
          <input ref={audioInputRef} type="file" accept="audio/*,.mp1,.mp2,.mp3,.mpeg,.wav,.m4a,.ogg,.aac,.flac" className="hidden" onChange={onAudioChange} />
          {hasAudio ? (
            <div className="space-y-2.5 rounded-xl border border-line bg-paper p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-medium text-ink">{form.audioNome || form.audioArquivo}</span>
                {readOnly ? null : (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button type="button" onClick={() => audioInputRef.current?.click()} className="inline-flex h-7 items-center rounded-full border border-line bg-card px-2.5 text-xs font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine">
                      Selecionar
                    </button>
                    <button type="button" onClick={onClearAudio} className="inline-flex h-7 items-center rounded-full border border-line bg-card px-2.5 text-xs font-medium text-danger hover:bg-danger-soft">
                      Remover
                    </button>
                  </div>
                )}
              </div>
              <audio controls preload="metadata" src={form.audioDataUrl || getAudioUrl(form.audioArquivo)} className="h-9 w-full" />
            </div>
          ) : readOnly ? (
            <p className="text-sm text-ink-soft">Sem prévia de áudio</p>
          ) : (
            <button type="button" onClick={() => audioInputRef.current?.click()} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-paper px-3 py-3 text-sm text-ink-soft hover:border-pine/50 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine">
              Selecionar arquivo de áudio (MP3, MPEG, WAV, M4A…)
            </button>
          )}
        </div>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-ink-soft">Observações</span>
          <WrapField multiline className="min-h-20" placeholder="Anotações sobre a música" value={form.observacoes} onChange={onField("observacoes")} maxLength={1000} readOnly={readOnly} />
        </label>
        <fieldset className="space-y-2 rounded-xl border border-line p-3">
          <legend className="w-fit px-1">
            <FieldName hint="Escolha os temas personalizados em que esta música aparece. Ela pode estar em mais de um tema.">
              Temas personalizados
            </FieldName>
          </legend>
          {themes.length === 0 ? (
            <p className="text-sm text-ink-soft">
              {readOnly
                ? "Nenhum tema personalizado criado."
                : "Nenhum tema personalizado criado. Crie temas em Temas."}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {themes.map((theme) => {
                const selected = selectedThemeIds.includes(theme.id);
                const editable = !readOnly && canManageThemes;
                return (
                  <label
                    key={theme.id}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium transition-colors ${selected ? "border-pine bg-pine/10 text-ink" : "border-line bg-paper text-ink-soft hover:border-pine/50 hover:text-ink"} ${editable ? "cursor-pointer" : "cursor-default opacity-70"}`}
                  >
                    <input
                      type="checkbox"
                      className="h-3.5 w-3.5 accent-pine"
                      checked={selected}
                      disabled={!editable}
                      onChange={() => onToggleTheme(theme.id)}
                    />
                    <span>{theme.name}</span>
                  </label>
                );
              })}
            </div>
          )}
        </fieldset>
      </div>
    </div>
  );
}

function FieldName({ children, hint, className = "text-xs font-medium text-ink-soft" }) {
  return (
    <span className={`inline-flex w-fit items-center gap-1 ${className}`}>
      {children}
      {hint ? <FieldHint text={hint} /> : null}
    </span>
  );
}

function TitleField({ value, onChange, readOnly }) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <div className="flex w-fit items-center gap-1">
        <label htmlFor={id} className="text-xs font-medium text-ink-soft">Título</label>
        <FieldHint text="O número segue a ordem alfabética do título e muda quando a coletânea muda." />
      </div>
      <input
        id={id}
        className="h-11 w-full rounded-xl border border-line bg-paper px-3 outline-none ring-pine focus:ring-2 read-only:opacity-70"
        placeholder="Título da música"
        value={value}
        onChange={onChange}
        maxLength={200}
        readOnly={readOnly}
      />
    </div>
  );
}

function blockNonDigits(event) {
  if (event.inputType === "insertFromPaste" || event.inputType === "insertFromDrop") return;
  if (event.data != null && /\D/.test(event.data)) event.preventDefault();
}

function keepDigits(event) {
  const value = event.target.value.replace(/\D/g, "");
  if (value !== event.target.value) event.target.value = value;
}

function useDigitInput(enabled) {
  const ref = useRef(null);
  useEffect(() => {
    const input = ref.current;
    if (!input || !enabled) return undefined;
    input.addEventListener("beforeinput", blockNonDigits);
    return () => input.removeEventListener("beforeinput", blockNonDigits);
  }, [enabled]);
  return ref;
}

function LabeledInput({ label, hint, value, onChange, readOnly, maxLength = 200, numeric = false }) {
  const id = useId();
  const ref = useDigitInput(numeric);
  return (
    <div className="space-y-1.5">
      <div className="flex w-fit items-center gap-1">
        <label htmlFor={id} className="text-xs font-medium text-ink-soft">{label}</label>
        {hint ? <FieldHint text={hint} /> : null}
      </div>
      <input
        ref={ref}
        id={id}
        className="h-11 w-full rounded-xl border border-line bg-paper px-3 text-ink outline-none ring-pine focus:ring-2 read-only:opacity-70"
        value={value}
        onChange={(event) => {
          if (numeric) keepDigits(event);
          onChange(event);
        }}
        maxLength={maxLength}
        inputMode={numeric ? "numeric" : "text"}
        placeholder={`Informe ${label.toLocaleLowerCase("pt-BR")}`}
        readOnly={readOnly}
      />
    </div>
  );
}

function CheckField({ checked, disabled, label, description, onChange }) {
  return (
    <div className="flex w-fit items-center gap-1 rounded-xl border border-line px-3 py-3">
      <label className="flex items-center gap-3">
        <input type="checkbox" className="h-4 w-4 accent-pine" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
        <span className="text-sm font-medium text-ink">{label}</span>
      </label>
      {description ? <FieldHint text={description} /> : null}
    </div>
  );
}

const COVERS_PER_PAGE = 20;

function SavedCoverPicker({ covers, currentFile, onChoose, onClose }) {
  const pageCount = Math.max(1, Math.ceil(covers.length / COVERS_PER_PAGE));
  const [page, setPage] = useState(() => {
    const index = covers.findIndex((cover) => cover.file === currentFile);
    return index < 0 ? 0 : Math.floor(index / COVERS_PER_PAGE);
  });
  const visibleCovers = covers.slice(page * COVERS_PER_PAGE, page * COVERS_PER_PAGE + COVERS_PER_PAGE);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="saved-covers-title"
        className="flex max-h-[min(40rem,100%)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <h3 id="saved-covers-title" className="text-base font-semibold text-ink">
            Selecionar
          </h3>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="inline-flex h-8 items-center rounded-full border border-line px-3 text-xs font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
          >
            Fechar
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {covers.length ? (
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-5" role="listbox" aria-label="Selecionar capa">
              {visibleCovers.map((cover) => {
                const selected = cover.file === currentFile;
                return (
                  <button
                    key={cover.file}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    aria-label="Capa salva"
                    onClick={() => onChoose(cover)}
                    className={`aspect-square overflow-hidden rounded-lg border p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                      selected ? "border-pine ring-2 ring-pine" : "border-line hover:border-pine/50"
                    }`}
                  >
                    <AlbumCover src={getCoverUrl(cover.file)} alt="Capa salva" className="block h-full w-full" />
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-ink-soft">Nenhuma capa salva no projeto.</p>
          )}
        </div>
        {covers.length ? (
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
            <p className="text-sm text-ink-soft">
              {page + 1} de {pageCount}
            </p>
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

function coverBlobToJpegDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth || 800;
      canvas.height = image.naturalHeight || 800;
      const context = canvas.getContext("2d");
      if (!context) {
        URL.revokeObjectURL(url);
        reject(new Error("capa_invalida"));
        return;
      }
      context.drawImage(image, 0, 0);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.92));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("capa_invalida"));
    };
    image.src = url;
  });
}

function WrapField({ value, onChange, multiline = false, className = "", readOnly = false, ...props }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      readOnly={readOnly}
      onChange={onChange}
      onKeyDown={multiline ? undefined : (event) => event.key === "Enter" && event.preventDefault()}
      className={`block w-full resize-none overflow-hidden rounded-xl border border-line bg-paper px-3 py-2.5 leading-snug outline-none ring-pine read-only:opacity-70 focus:ring-2 ${className}`}
      {...props}
    />
  );
}
