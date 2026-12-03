import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  createSong,
  getAudioUrl,
  getCoverUrl,
  getSong,
  listCategories,
  messageForSongError,
  updateSong,
  useSongCatalog,
} from "@/api/songs.js";
import AlbumCover from "@/components/AlbumCover.jsx";
import ChordEditor from "@/components/ChordEditor.jsx";
import { splitLyrics } from "@/components/Lyrics.jsx";
import LyricEditor from "@/components/LyricEditor.jsx";
import VocalArrangementEditor from "@/components/VocalArrangementEditor.jsx";
import { packChordLines, syncChordLines } from "@/lib/chords.js";
import { categoryOptions } from "@/lib/categories.js";
import { fold } from "@/lib/songs.js";
import { buildFullSongLyrics, hasMarkedVoices, packLyrics } from "@/lib/voices.js";

const emptyForm = {
  titulo: "",
  compositor: "",
  autor: "",
  interprete: "",
  album: "",
  ano: "",
  observacoes: "",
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
  letraVozes: "",
  vozesArranjo: [],
  cifraLetra: [],
  cifraRefrao: [],
};

function fieldsFromSong(song) {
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
    ? buildFullSongLyrics({
        letra,
        refrao,
        vozesLetra,
        vozesRefrao,
        cronologica,
        refraoPrimeiro,
      })
    : { text: "", marks: [] };

  const letraVozes = storedLetraVozes || built.text;
  const vozesArranjo = storedLetraVozes ? storedVozesArranjo : built.marks;
  const somenteVozes =
    Boolean(song.somenteVozes) && (Boolean(letraVozes) || hasMarkedVoices(vozesArranjo));

  return {
    titulo: song.titulo || "",
    compositor: song.compositor || "",
    autor: song.autor || "",
    interprete: song.interprete || "",
    album: song.album || "",
    ano: song.ano || "",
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
    letraVozes,
    vozesArranjo,
    cifraLetra: syncChordLines(letra, song.cifraLetra),
    cifraRefrao: syncChordLines(refrao, song.cifraRefrao),
  };
}

const VALID_TABS = new Set(["letra", "arranjo", "cifra", "info"]);

function WrapField({ value, onChange, multiline = false, className = "", ...props }) {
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
      onChange={onChange}
      onKeyDown={multiline ? undefined : (event) => event.key === "Enter" && event.preventDefault()}
      className={`block w-full resize-none overflow-hidden rounded-xl border border-line bg-paper px-3 py-2.5 leading-snug outline-none ring-pine focus:ring-2 ${className}`}
      {...props}
    />
  );
}

export default function SongFormPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const editing = id != null;
  const numericId = Number(id);
  const initialTab = searchParams.get("aba");
  const returnTo =
    editing && searchParams.get("returnTo") === "/admin/previews"
      ? "/admin/previews"
      : null;
  const [form, setForm] = useState(emptyForm);
  const [contentTab, setContentTab] = useState(
    VALID_TABS.has(initialTab) ? initialTab : "info",
  );
  const [status, setStatus] = useState(editing ? "loading" : "ready");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [registeredCategories, setRegisteredCategories] = useState(null);
  const [categoriesError, setCategoriesError] = useState("");
  const { songs: catalogSongs, status: catalogStatus, error: catalogError } = useSongCatalog();
  const audioInputRef = useRef(null);
  const coverInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    listCategories().then((categories) => {
      if (active) setRegisteredCategories(categories);
    }).catch((err) => {
      console.error("Falha ao carregar cadastros:", err);
      if (active) setCategoriesError("Não foi possível carregar as opções cadastradas.");
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!editing) return undefined;
    if (!Number.isInteger(numericId)) {
      setStatus("missing");
      return undefined;
    }
    setStatus("loading");
    let active = true;
    getSong(numericId)
      .then((song) => {
        if (!active) return;
        setForm(fieldsFromSong(song));
        setStatus("ready");
      })
      .catch((err) => {
        if (!active) return;
        setStatus(err.status === 404 ? "missing" : "error");
        setError(messageForSongError(err));
      });
    return () => {
      active = false;
    };
  }, [editing, numericId]);

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const options = registeredCategories ? categoryOptions(catalogSongs, registeredCategories) : null;
  const categoriesReady = Boolean(options) && catalogStatus === "ready";
  const fieldOptions = options ? {
    autor: options.autores,
    compositor: options.compositores,
    album: options.albuns.filter((item) => fold(item.compositor) === fold(form.compositor)).map((item) => item.nome),
    ano: options.anos,
  } : { autor: [], compositor: [], album: [], ano: [] };

  const updateLyricsPart = (updates) => {
    setForm((current) => ({ ...current, ...updates }));
  };

  const handleAudioChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;
      setForm((current) => ({
        ...current,
        audioDataUrl: dataUrl,
        audioNome: file.name,
        removeAudio: false,
      }));
    };
    reader.readAsDataURL(file);
  };

  const openAudioPicker = () => audioInputRef.current?.click();

  const handleCoverChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Selecione uma imagem JPG, PNG ou WebP.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("A imagem deve ter no máximo 10 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError("Não foi possível ler a imagem selecionada.");
        return;
      }
      const image = new Image();
      image.onload = () => {
        const side = Math.min(image.naturalWidth, image.naturalHeight);
        if (!side) {
          setError("A imagem selecionada é inválida.");
          return;
        }
        const canvas = document.createElement("canvas");
        canvas.width = 800;
        canvas.height = 800;
        const context = canvas.getContext("2d");
        if (!context) {
          setError("Não foi possível preparar a capa.");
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
        setForm((current) => ({
          ...current,
          capaDataUrl: canvas.toDataURL("image/jpeg", 0.88),
          capaNome: file.name,
          removeCapa: false,
        }));
      };
      image.onerror = () => setError("Não foi possível abrir a imagem selecionada.");
      image.src = reader.result;
    };
    reader.onerror = () => setError("Não foi possível ler a imagem selecionada.");
    reader.readAsDataURL(file);
  };

  const openCoverPicker = () => coverInputRef.current?.click();

  const clearAudio = () => {
    setForm((current) => ({
      ...current,
      audioDataUrl: "",
      audioNome: "",
      removeAudio: true,
    }));
  };

  const clearCover = () => {
    setForm((current) => ({
      ...current,
      capaDataUrl: "",
      capaNome: "",
      removeCapa: true,
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.titulo.trim()) {
      setContentTab("info");
      setError(messageForSongError(new Error("titulo_invalido")));
      return;
    }
    setSaving(true);
    setError("");
    const baseLetra = form.letra.trim() ? form.letra : form.letraVozes;
    const letraPack = packLyrics(baseLetra, []);
    const refraoPack = packLyrics(form.refrao, []);
    const vozesPack = packLyrics(form.letraVozes, form.vozesArranjo);
    const hasArranjoVoices = Boolean(vozesPack.text);

    const payload = {
      titulo: form.titulo.trim(),
      compositor: form.compositor,
      autor: form.autor,
      interprete: form.interprete,
      album: form.album,
      ano: form.ano,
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
      letraVozes: hasArranjoVoices ? vozesPack.text : "",
      vozesArranjo: hasArranjoVoices ? vozesPack.marks : [],
      cifraLetra: syncChordLines(letraPack.text, packChordLines(baseLetra, form.cifraLetra)),
      cifraRefrao: syncChordLines(refraoPack.text, packChordLines(form.refrao, form.cifraRefrao)),
    };
    try {
      const saved = editing
        ? await updateSong(numericId, payload)
        : await createSong(payload);
      navigate(returnTo || `/musicas/${saved.id}`, { replace: true });
    } catch (err) {
      setError(messageForSongError(err));
      setSaving(false);
    }
  };

  return (
    <div className="song-enter flex h-full min-h-0 flex-1 flex-col overflow-x-clip">
      <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-1 border-b border-pine-dark bg-pine px-2 text-white shadow-sm landscape-mobile:h-11">
        <Link
          to={returnTo || (editing ? `/musicas/${id}` : "/")}
          className="inline-flex h-10 w-10 landscape-mobile:h-8 landscape-mobile:w-8 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label="Voltar"
        >
          <span aria-hidden className="text-xl leading-none">
            ‹
          </span>
        </Link>
        <h1 className="min-w-0 flex-1 truncate px-1 text-base font-semibold text-white">
          {editing ? "Editar música" : "Nova música"}
        </h1>
      </header>

      {status === "loading" ? (
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4" aria-hidden>
          <div className="h-11 animate-pulse rounded-xl bg-paper" />
          <div className="h-11 animate-pulse rounded-xl bg-paper" />
          <div className="h-48 animate-pulse rounded-xl bg-paper" />
        </div>
      ) : status === "missing" ? (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-16 text-center">
          <p className="text-base font-medium">Música não encontrada</p>
          <Link to="/" className="mt-3 inline-block text-sm font-medium text-pine hover:underline">
            Voltar à lista
          </Link>
        </div>
      ) : (
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={submit}>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4">
            <div
              className="grid grid-cols-4 rounded-xl border border-line bg-paper p-0.5"
              role="tablist"
              aria-label="Conteúdo da música"
            >
              <TabButton active={contentTab === "info"} onClick={() => setContentTab("info")}>
                Info
              </TabButton>
              <TabButton active={contentTab === "letra"} onClick={() => setContentTab("letra")}>
                Letra
              </TabButton>
              <TabButton active={contentTab === "arranjo"} onClick={() => setContentTab("arranjo")}>
                Vozes
              </TabButton>
              <TabButton active={contentTab === "cifra"} onClick={() => setContentTab("cifra")}>
                Cifra
              </TabButton>
            </div>

            {contentTab === "letra" ? (
              <>
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-ink-soft">Letra</p>
                  <LyricEditor
                    label="Letra"
                    text={form.letra}
                    marks={[]}
                    showVoiceTools={false}
                    placeholder={"Primeira estrofe\n\nSegunda estrofe"}
                    minClass="min-h-48"
                    onChange={({ text }) =>
                      updateLyricsPart({
                        letra: text,
                        cifraLetra: syncChordLines(text, form.cifraLetra),
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <p className="text-center text-[0.78em] tracking-[0.16em] text-ink-soft">Refrão</p>
                  <LyricEditor
                    label="Texto do refrão"
                    text={form.refrao}
                    marks={[]}
                    showVoiceTools={false}
                    placeholder="Texto do refrão"
                    italic
                    onChange={({ text }) =>
                      updateLyricsPart({
                        refrao: text,
                        cifraRefrao: syncChordLines(text, form.cifraRefrao),
                      })
                    }
                  />
                </div>
                {form.refrao.trim() ? (
                  <div className="space-y-3">
                    <label className="flex items-start gap-3 rounded-xl border border-line px-3 py-3">
                      <input
                        type="checkbox"
                        className="mt-0.5 h-4 w-4 accent-pine"
                        checked={form.refraoPrimeiro}
                        onChange={(event) =>
                          updateLyricsPart({ refraoPrimeiro: event.target.checked })
                        }
                      />
                      <span>
                        <span className="block text-sm font-medium">Refrão primeiro</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">
                          O refrão fica no topo desta música. Com a ordem cronológica, ele também se repete depois de cada estrofe.
                        </span>
                      </span>
                    </label>
                    <label className="flex items-start gap-3 rounded-xl border border-line px-3 py-3">
                      <input
                        type="checkbox"
                        className="mt-0.5 h-4 w-4 accent-pine"
                        checked={form.cronologica}
                        onChange={(event) =>
                          updateLyricsPart({ cronologica: event.target.checked })
                        }
                      />
                      <span>
                        <span className="block text-sm font-medium">Ordem cronológica</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">
                          Permite repetir o refrão depois de cada estrofe. Marcar aqui não liga a cronologia de quem está lendo.
                        </span>
                      </span>
                    </label>
                  </div>
                ) : null}
              </>
            ) : contentTab === "arranjo" ? (
              <VocalArrangementEditor
                text={form.letraVozes}
                marks={form.vozesArranjo}
                somenteVozes={form.somenteVozes}
                onChange={({ text, marks }) =>
                  setForm((current) => ({
                    ...current,
                    letraVozes: text,
                    vozesArranjo: marks,
                  }))
                }
                onSomenteVozesChange={(somenteVozes) =>
                  setForm((current) => ({
                    ...current,
                    somenteVozes,
                  }))
                }
              />
            ) : contentTab === "cifra" ? (
              <>
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-ink-soft">Cifra da letra</p>
                  <p className="text-xs leading-relaxed text-ink-soft">
                    Digite acordes acima de cada linha (C, Dm, F#m7, G7(9), C/E…). Use espaços para
                    alinhar. Na leitura, dá para mudar o tom da cifra.
                  </p>
                  <ChordEditor
                    label="Cifra da letra"
                    text={form.letra}
                    chords={form.cifraLetra}
                    onChange={(cifraLetra) => setForm((current) => ({ ...current, cifraLetra }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <p className="text-[0.78em] tracking-[0.16em] text-ink-soft">Refrão</p>
                  <ChordEditor
                    label="Cifra do refrão"
                    text={form.refrao}
                    chords={form.cifraRefrao}
                    italic
                    emptyHint="Escreva o refrão na aba Letra para cifrar aqui."
                    onChange={(cifraRefrao) => setForm((current) => ({ ...current, cifraRefrao }))}
                  />
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-ink-soft">Título</span>
                    <input
                      className="h-11 w-full rounded-xl border border-line bg-paper px-3 outline-none ring-pine focus:ring-2"
                      placeholder="Título da música"
                      value={form.titulo}
                      onChange={setField("titulo")}
                      maxLength={200}
                      aria-describedby="titulo-numero"
                      required
                    />
                  </label>
                  <p id="titulo-numero" className="text-xs leading-relaxed text-ink-soft">
                    O número segue a ordem alfabética do título e muda quando a coletânea muda.
                  </p>
                </div>

                <fieldset className="space-y-3 rounded-xl border border-line p-3">
                  <legend className="px-1 text-xs font-medium text-ink-soft">
                    Dados da música
                  </legend>
                  {categoriesError || catalogError ? <p role="alert" className="text-sm text-danger">{categoriesError || catalogError}</p> : null}
                  {[
                    ["compositor", "Compositor"],
                    ["autor", "Autor da letra"],
                    ["album", "Álbum"],
                    ["ano", "Ano de lançamento"],
                  ].map(([field, label]) => (
                    <label key={field} className="block space-y-1.5">
                      <span className="text-xs font-medium text-ink-soft">{label}</span>
                      <select
                        className="h-11 w-full rounded-xl border border-line bg-paper px-3 text-ink outline-none ring-pine focus:ring-2 disabled:opacity-60"
                        value={form[field]}
                        disabled={!categoriesReady}
                        onChange={field === "compositor" ? (event) => {
                          const compositor = event.target.value;
                          setForm((current) => ({
                            ...current,
                            compositor,
                            album: fold(current.compositor) === fold(compositor) ? current.album : "",
                          }));
                        } : setField(field)}
                      >
                        <option value="">Não informado</option>
                        {form[field] && !fieldOptions[field].includes(form[field]) ? <option value={form[field]}>{form[field]}</option> : null}
                        {fieldOptions[field].map((item) => <option key={item} value={item}>{item}</option>)}
                      </select>
                    </label>
                  ))}
                  <p className="text-xs text-ink-soft">Cadastre novas opções em Admin &gt; Cadastro de categorias.</p>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-ink-soft">Intérprete</span>
                    <WrapField
                      placeholder="Quem canta na gravação"
                      value={form.interprete}
                      onChange={setField("interprete")}
                      maxLength={200}
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-ink-soft">Observações</span>
                    <WrapField
                      multiline
                      className="min-h-20"
                      placeholder="Anotações sobre a música"
                      value={form.observacoes}
                      onChange={setField("observacoes")}
                      maxLength={1000}
                    />
                  </label>
                </fieldset>

                <div className="space-y-2 rounded-xl border border-line p-3">
                  <span className="block text-xs font-medium text-ink-soft">Capa do álbum</span>
                  <div className="flex items-center gap-3">
                    <AlbumCover
                      src={
                        form.capaDataUrl ||
                        (form.capaArquivo && !form.removeCapa
                          ? getCoverUrl(form.capaArquivo)
                          : "")
                      }
                      title={form.album || form.titulo}
                      className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-line"
                    />
                    <div className="min-w-0 flex-1">
                      <input
                        ref={coverInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={handleCoverChange}
                      />
                      {form.capaDataUrl || (form.capaArquivo && !form.removeCapa) ? (
                        <>
                          <p className="truncate text-sm font-medium text-ink">
                            {form.capaNome || "Capa cadastrada"}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={openCoverPicker}
                              className="inline-flex h-8 items-center rounded-full border border-line bg-card px-3 text-xs font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                            >
                              Trocar capa
                            </button>
                            <button
                              type="button"
                              onClick={clearCover}
                              className="inline-flex h-8 items-center rounded-full border border-line bg-card px-3 text-xs font-medium text-danger hover:bg-danger-soft"
                            >
                              Remover
                            </button>
                          </div>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={openCoverPicker}
                          className="inline-flex min-h-10 items-center rounded-xl border border-dashed border-line px-3 text-sm text-ink-soft hover:border-pine/50 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                        >
                          Enviar capa
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-ink-soft">
                    JPG, PNG ou WebP até 10 MB. A imagem será recortada ao centro para ficar quadrada.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-ink-soft">
                    Demonstração (MP3 / MPEG / Áudio)
                  </span>
                  <input
                    ref={audioInputRef}
                    type="file"
                    accept="audio/*,.mp1,.mp2,.mp3,.mpeg,.wav,.m4a,.ogg,.aac,.flac"
                    className="hidden"
                    onChange={handleAudioChange}
                  />
                  {form.audioDataUrl || (form.audioArquivo && !form.removeAudio) ? (
                    <div className="space-y-2.5 rounded-xl border border-line bg-paper p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-medium text-ink">
                          {form.audioNome || form.audioArquivo}
                        </span>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={openAudioPicker}
                            className="inline-flex h-7 items-center rounded-full border border-line bg-card px-2.5 text-xs font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                          >
                            Trocar
                          </button>
                          <button
                            type="button"
                            onClick={clearAudio}
                            className="inline-flex h-7 items-center rounded-full border border-line bg-card px-2.5 text-xs font-medium text-danger hover:bg-danger-soft"
                          >
                            Remover
                          </button>
                        </div>
                      </div>
                      <audio
                        controls
                        preload="metadata"
                        src={form.audioDataUrl || getAudioUrl(form.audioArquivo)}
                        className="h-9 w-full"
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={openAudioPicker}
                      className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-paper px-3 py-3 text-sm text-ink-soft hover:border-pine/50 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                    >
                      <span>Selecionar arquivo de áudio (MP3, MPEG, WAV, M4A…)</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="shrink-0 border-t border-line bg-card px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] landscape-mobile:py-2">
            {error ? <p className="mb-2 text-sm text-danger">{error}</p> : null}
            <div className="flex justify-end gap-2">
              <Link
                to={returnTo || (editing ? `/musicas/${id}` : "/")}
                className="inline-flex h-10 items-center rounded-lg border border-line px-3 text-sm hover:bg-paper"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                className="h-10 rounded-lg bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark disabled:opacity-60"
                disabled={saving}
              >
                {saving ? "Salvando…" : "Salvar"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      className={`h-9 truncate rounded-[0.65rem] px-1.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine sm:text-sm ${
        active ? "bg-card text-ink shadow-sm" : "text-ink-soft hover:text-ink"
      }`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
