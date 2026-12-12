import { useRef, useState } from "react";
import { OFFICIAL_THEMES } from "@/data/officialThemes.js";
import { useI18n } from "@/lib/i18n.js";
import {
  clampImageOpacity,
  deleteCustomTheme,
  saveCustomTheme,
  selectVisualTheme,
  svgDataUri,
  useActiveVisualTheme,
  useAppThemes,
} from "@/lib/appThemes.js";
import { useShowsAdminUi } from "@/lib/adminUiPreview.js";

const EMPTY_DRAFT = {
  id: "",
  name: "",
  headerBgColor: "#2563EB",
  customImageUrl: "",
  customImageOpacity: 0.15,
};

export default function VisualThemeSettings() {
  const { t } = useI18n();
  const stored = useAppThemes();
  const active = useActiveVisualTheme();
  const premium = useShowsAdminUi();
  const noticeRef = useRef(null);
  const fileRef = useRef(null);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");

  const openNotice = () => noticeRef.current?.showModal();

  const choose = (id) => {
    setError("");
    const result = selectVisualTheme(id);
    if (!result.ok && result.reason === "premium") openNotice();
  };

  const startCreate = () => {
    setError("");
    if (!premium) {
      openNotice();
      return;
    }
    setDraft({ ...EMPTY_DRAFT });
  };

  const startEdit = (theme) => {
    setError("");
    if (!premium) {
      openNotice();
      return;
    }
    setDraft({
      id: theme.id,
      name: theme.name,
      headerBgColor: theme.headerBgColor,
      customImageUrl: theme.customImageUrl,
      customImageOpacity: theme.customImageOpacity ?? 0.15,
    });
  };

  const onFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !draft) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError(t("Selecione uma imagem JPG, PNG ou WebP."));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError(t("A imagem deve ter no máximo 8 MB."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError(t("Não foi possível ler a imagem selecionada."));
        return;
      }
      compressThemeImage(reader.result)
        .then((customImageUrl) => setDraft((current) => (current ? { ...current, customImageUrl } : current)))
        .catch(() => setError(t("Não foi possível abrir a imagem selecionada.")));
    };
    reader.onerror = () => setError(t("Não foi possível ler a imagem selecionada."));
    reader.readAsDataURL(file);
  };

  const save = () => {
    if (!draft) return;
    setError("");
    try {
      const result = saveCustomTheme(draft);
      if (!result.ok) {
        if (result.reason === "premium") openNotice();
        else setError(t("Informe um nome, uma imagem e a cor do cabeçalho."));
        return;
      }
      selectVisualTheme(result.theme.id);
      setDraft(null);
    } catch {
      setError(t("A imagem é grande demais para ficar salva neste aparelho."));
    }
  };

  const remove = (id) => {
    setError("");
    try {
      deleteCustomTheme(id);
      if (draft?.id === id) setDraft(null);
    } catch {
      setError(t("Não foi possível apagar este fundo."));
    }
  };

  const themes = [
    { id: "", name: "Do aplicativo", category: "free", pageBgColor: "", headerBgColor: "" },
    ...OFFICIAL_THEMES,
    ...stored.custom,
  ];

  return (
    <section className="border-t border-line/80 pt-5">
      <h2 className="text-sm font-semibold text-ink">{t("Temas visuais")}</h2>
      <p className="mt-0.5 text-xs text-ink-soft">
        {t("Fundo da letra e cor do cabeçalho. A imagem própria fica suave, com um véu escuro para a leitura continuar nítida.")}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2" role="list">
        {themes.map((theme) => {
          const selected = theme.id ? active?.id === theme.id : !active;
          const locked = theme.category === "premium" && !premium;
          return (
            <div key={theme.id || "app"} role="listitem" className="min-w-0">
              <button
                type="button"
                aria-pressed={selected}
                aria-label={locked ? `${t(theme.name)}${t(", bloqueado")}` : t(theme.name)}
                onClick={() => choose(theme.id)}
                className={`w-full overflow-hidden rounded-xl border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                  selected ? "border-pine ring-2 ring-pine" : "border-line"
                }`}
              >
                <ThemeSwatch theme={theme} />
                <span className="flex items-center gap-1 px-2 py-1.5">
                  <span className="min-w-0 flex-1 truncate text-xs font-medium text-ink">{t(theme.name)}</span>
                  {locked ? <LockIcon /> : null}
                </span>
              </button>
              {theme.category === "custom" ? (
                <div className="mt-1 flex gap-2 px-0.5">
                  <button type="button" onClick={() => startEdit(theme)} className="text-xs font-medium text-pine">{t("Editar")}</button>
                  <button type="button" onClick={() => remove(theme.id)} className="text-xs font-medium text-danger">{t("Apagar")}</button>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={startCreate}
        className="mt-3 inline-flex h-10 items-center justify-center rounded-xl border border-line bg-card px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
      >
        {t("+ Criar meu fundo")}
      </button>

      {draft ? (
        <form
          className="mt-4 space-y-3 rounded-2xl border border-line bg-paper/50 p-3"
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <h3 className="text-sm font-semibold text-ink">{draft.id ? t("Editar fundo") : t("Novo fundo")}</h3>
          <label className="block text-xs font-medium text-ink">
            {t("Nome")}
            <input
              value={draft.name}
              maxLength={40}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              className="mt-1 h-10 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink outline-none ring-pine focus:ring-2"
            />
          </label>
          <div>
            <p className="text-xs font-medium text-ink">{t("Imagem")}</p>
            {draft.customImageUrl ? (
              <div className="relative mt-1 h-24 overflow-hidden rounded-xl border border-line">
                <img alt="" src={draft.customImageUrl} className="h-full w-full object-cover" style={{ opacity: draft.customImageOpacity }} />
                <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(18,18,18,0.75), rgba(18,18,18,0.88))" }} />
                <p className="absolute inset-0 flex items-center justify-center font-lyric text-sm text-white">Cantai ao Senhor</p>
              </div>
            ) : (
              <p className="mt-1 text-xs text-ink-soft">{t("Nenhuma imagem selecionada.")}</p>
            )}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="mt-2 inline-flex h-10 items-center justify-center rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              {draft.customImageUrl ? t("Trocar imagem") : t("Adicionar imagem")}
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label={t("Imagem do fundo")} onChange={onFile} />
          </div>
          <label className="block text-xs font-medium text-ink">
            {t("Opacidade da imagem: {value}%", { value: Math.round(draft.customImageOpacity * 100) })}
            <input
              type="range"
              min="5"
              max="35"
              value={Math.round(draft.customImageOpacity * 100)}
              onChange={(event) => setDraft({ ...draft, customImageOpacity: clampImageOpacity(Number(event.target.value) / 100) })}
              className="mt-2 w-full"
            />
          </label>
          <label className="flex items-center justify-between gap-3 text-xs font-medium text-ink">
            {t("Cor do cabeçalho")}
            <input
              type="color"
              aria-label={t("Cor do cabeçalho")}
              value={draft.headerBgColor}
              onChange={(event) => setDraft({ ...draft, headerBgColor: event.target.value })}
              className="h-9 w-12 cursor-pointer rounded-lg border border-line bg-card"
            />
          </label>
          <div className="flex gap-2">
            <button type="submit" className="inline-flex h-10 items-center justify-center rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine">
              {t("Salvar")}
            </button>
            <button type="button" onClick={() => setDraft(null)} className="inline-flex h-10 items-center justify-center rounded-xl border border-line bg-card px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine">
              {t("Cancelar")}
            </button>
          </div>
        </form>
      ) : null}

      {error ? <p role="alert" className="mt-3 text-sm text-danger">{error}</p> : null}

      <dialog
        ref={noticeRef}
        className="m-auto max-w-sm rounded-2xl bg-card p-4 text-ink shadow-xl backdrop:bg-black/50"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <h3 className="text-sm font-semibold">{t("Tema de um plano")}</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          {t("Este fundo faz parte de um plano e ainda não está liberado neste aparelho.")}
        </p>
        <button
          type="button"
          onClick={() => noticeRef.current?.close()}
          className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-pine px-4 text-sm font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
        >
          {t("Entendi")}
        </button>
      </dialog>
    </section>
  );
}

function ThemeSwatch({ theme }) {
  if (!theme.pageBgColor) {
    return <span className="block h-16 bg-gradient-to-br from-paper to-pine/70" />;
  }
  return (
    <span className="relative block h-16 overflow-hidden" style={{ backgroundColor: theme.pageBgColor }}>
      {theme.patternSvg ? (
        <span
          className="absolute inset-0"
          style={{
            backgroundImage: `url("${svgDataUri(theme.patternSvg)}")`,
            backgroundRepeat: "repeat",
            opacity: theme.patternOpacity ?? 0.05,
          }}
        />
      ) : null}
      {theme.customImageUrl ? (
        <img alt="" src={theme.customImageUrl} className="absolute inset-0 h-full w-full object-cover" style={{ opacity: theme.customImageOpacity ?? 0.15 }} />
      ) : null}
      <span className="absolute inset-x-0 top-0 h-2" style={{ backgroundColor: theme.headerBgColor }} />
    </span>
  );
}

function LockIcon() {
  const { t } = useI18n();
  return (
    <svg viewBox="0 0 24 24" aria-label={t("Bloqueado")} className="h-3.5 w-3.5 shrink-0 text-ink-soft" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="6" y="11" width="12" height="8" rx="1.5" />
      <path d="M8.5 11V8.5a3.5 3.5 0 0 1 7 0V11" />
    </svg>
  );
}

function compressThemeImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const scale = image.naturalWidth > 1080 ? 1080 / image.naturalWidth : 1;
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("canvas"));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const webp = canvas.toDataURL("image/webp", 0.8);
      resolve(webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", 0.8));
    };
    image.onerror = () => reject(new Error("imagem"));
    image.src = dataUrl;
  });
}
