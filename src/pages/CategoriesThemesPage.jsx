import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import PageHeader, { useHeaderIconButtonClass } from "@/components/PageHeader.jsx";
import ThemeAppearancePicker from "@/components/ThemeAppearancePicker.jsx";
import {
  publishSongThemes,
  refreshPublishedSongThemes,
  songThemeErrorMessage,
  useSongThemes,
} from "@/lib/songThemes.js";
import { resolveThemeColors, themeColorClass } from "@/lib/themeAppearance.js";

export default function CategoriesThemesPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("laranja");
  const [publishStatus, setPublishStatus] = useState("");
  const [publishMessage, setPublishMessage] = useState("");
  const [publishError, setPublishError] = useState("");
  const nameInputRef = useRef(null);
  const {
    themes,
    error,
    isReady,
    canManage,
    createTheme,
  } = useSongThemes();
  const themeColors = resolveThemeColors(themes);
  const usedColors = [...themeColors.values()];
  const iconButtonClass = useHeaderIconButtonClass();

  useEffect(() => {
    if (showCreate) nameInputRef.current?.focus();
  }, [showCreate]);

  const submitTheme = (event) => {
    event.preventDefault();
      if (createTheme(name, description, color)) {
        setName("");
        setDescription("");
        setColor("laranja");
        setShowCreate(false);
      }
  };

  const handlePublish = async () => {
    setPublishStatus("saving");
    setPublishMessage("");
    setPublishError("");
    try {
      await publishSongThemes(themes);
      await refreshPublishedSongThemes();
      setPublishStatus("ok");
      setPublishMessage(
        "Temas publicados. Abra o aplicativo em todos os dispositivos.",
      );
    } catch (error) {
      if (error.message === "theme_publish_unavailable") {
        try {
          const blob = new Blob([JSON.stringify(themes, null, 2)], {
            type: "application/json",
          });
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement("a");
          anchor.href = url;
          anchor.download = "song-themes.json";
          document.body.appendChild(anchor);
          anchor.click();
          document.body.removeChild(anchor);
          URL.revokeObjectURL(url);
          setPublishStatus("ok");
          setPublishMessage(
            "Este site é estático. Substitua data/song-themes.json no repositório e publique para distribuir aos usuários.",
          );
        } catch {
          setPublishStatus("error");
          setPublishError("Não foi possível publicar os temas.");
        }
      } else {
        setPublishStatus("error");
        setPublishError(songThemeErrorMessage(error) || String(error));
      }
    }
  };

  return (
    <>
      <PageHeader
        title="Temas"
        subtitle="Temas personalizados"
        backTo="/mais"
        backLabel="Voltar para Mais+"
        actions={canManage ? (
          <button
            type="button"
            onClick={() => setShowCreate((current) => !current)}
            aria-expanded={showCreate}
            aria-label={showCreate ? "Fechar criação de tema" : "Criar tema"}
            className={iconButtonClass(showCreate)}
          >
            <PlusIcon />
          </button>
        ) : null}
      />

      {canManage && showCreate ? (
        <form
          onSubmit={submitTheme}
          className="drop-in space-y-3 border-b border-line bg-card p-4"
        >
          <label htmlFor="song-theme-name" className="block text-sm font-medium text-ink">
            Nome do tema
          </label>
          <input
            ref={nameInputRef}
            id="song-theme-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
            placeholder="Ex.: Páscoa, Gratidão..."
            className="h-10 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
          />
          <label htmlFor="song-theme-description" className="block text-sm font-medium text-ink">
            Descrição do tema
          </label>
          <textarea
            id="song-theme-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={300}
            rows={3}
            placeholder="Ex.: Músicas para celebrar a Páscoa e a ressurreição de Jesus"
            className="w-full resize-y rounded-xl border border-line bg-paper px-3 py-2.5 text-sm leading-snug text-ink placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
          />
          <ThemeAppearancePicker
            color={color}
            onColorChange={setColor}
            unavailableColors={usedColors}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setName("");
                setDescription("");
                setColor("laranja");
                setShowCreate(false);
              }}
              className="inline-flex h-9 items-center rounded-full border border-line px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="inline-flex h-9 items-center rounded-full bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:cursor-not-allowed disabled:opacity-50"
            >
              Criar tema
            </button>
          </div>
        </form>
      ) : null}

      {error ? (
        <p role="alert" className="px-4 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      {!isReady ? (
        <div className="space-y-2 p-4" aria-hidden>
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="h-14 animate-pulse rounded-xl bg-paper" />
          ))}
        </div>
      ) : themes.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="text-base font-medium">Nenhum tema criado</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-ink-soft">
            {canManage
              ? "Toque em + para criar um tema. Também é possível escolher os temas ao editar uma música, na aba Informações."
              : "Nenhum tema personalizado disponível no momento."}
          </p>
        </div>
      ) : (
        <ul>
          {themes.map((theme) => {
            const colorId = themeColors.get(theme.id) || "laranja";
            return (
              <li key={theme.id} className="border-b border-line/80 last:border-b-0">
                <Link
                  to={`/temas/${encodeURIComponent(theme.id)}`}
                  className="flex min-h-14 w-full min-w-0 items-stretch gap-3 px-4 py-3 text-left hover:bg-paper"
                >
                  <span aria-hidden className={`w-1.5 shrink-0 self-stretch rounded-full bg-current ${themeColorClass(colorId)}`} />
                  <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                    <span className="min-w-0 flex-1">
                      <span className="block whitespace-normal break-words text-[0.9375rem] font-medium leading-snug text-ink">
                        {theme.name}
                      </span>
                      {theme.description ? (
                        <span className="mt-0.5 block whitespace-normal break-words text-xs leading-snug text-ink-soft">
                          {theme.description}
                        </span>
                      ) : null}
                      <span className="mt-0.5 block truncate text-xs leading-snug text-ink-soft">
                        {theme.songIds.length}{" "}
                        {theme.songIds.length === 1 ? "música" : "músicas"}
                      </span>
                    </span>
                    <span aria-hidden className="text-lg leading-none text-ink-soft">
                      ›
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {canManage && themes.length > 0 && (
        <section className="px-4 py-3 border-t border-line/60 bg-paper/40">
          <button
            type="button"
            disabled={publishStatus === "saving"}
            onClick={handlePublish}
            className={`inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2 text-sm font-medium text-ink hover:bg-paper/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60 ${publishStatus === "saving" ? "opacity-70 cursor-not-allowed" : ""}`}
          >
            <PublishIcon />
            {publishStatus === "saving" ? "Publicando..." : "Publicar temas para todos os dispositivos"}
          </button>
          {publishStatus === "ok" && publishMessage ? (
            <p role="status" className="mt-2 px-3 py-2 rounded-xl border border-pine/20 bg-pine/10 text-sm text-pine text-pine/90">
              {publishMessage}
            </p>
          ) : null}
          {publishError ? (
            <p role="alert" className="mt-2 px-3 py-2 rounded-xl border border-danger/30 bg-danger-soft text-sm text-danger text-danger/90">
              {publishError}
            </p>
          ) : null}
        </section>
      )}
    </>
  );
}

function PublishIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 11h20M4 3.5v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3M5 19.5v-13a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v13M3 17v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2M3 17l2 2m0 0 2-2m-2 2 2 2" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
