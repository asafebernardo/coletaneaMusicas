import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import CommunityDownloadBanner from "@/components/CommunityDownloadBanner.jsx";
import CommunityUpdateNotice from "@/components/CommunityUpdateNotice.jsx";
import PageHeader, { useHeaderIconButtonClass } from "@/components/PageHeader.jsx";
import { reloadSongCatalog } from "@/api/songs.js";
import { useI18n } from "@/lib/i18n.js";
import { deleteCommunity, ensureCatalogCommunityReady } from "@/lib/communities.js";
import { useCommunitySwitcher } from "@/lib/useCommunitySwitcher.js";

export default function CommunitiesMinePage({ embedded = false }) {
  const { t } = useI18n();
  const iconButtonClass = useHeaderIconButtonClass();
  const {
    communities,
    active,
    download,
    downloadError,
    cancelDownload,
  } = useCommunitySwitcher();
  const [confirmId, setConfirmId] = useState("");

  const mine = useMemo(
    () => communities.filter((community) => community.origem === "local"),
    [communities],
  );
  const confirming = mine.find((community) => community.id === confirmId) || null;

  const removeCommunity = (community) => {
    const wasActive = community.id === active.id;
    try {
      deleteCommunity(community.id);
    } catch {
      return;
    }
    setConfirmId("");
    if (!wasActive) return;
    ensureCatalogCommunityReady();
    reloadSongCatalog();
  };

  return (
    <>
      {embedded ? null : <PageHeader
        title="Minhas comunidades"
        subtitle="Criar e gerenciar comunidades neste aparelho"
        backTo="/catalog"
        backLabel="Voltar para Músicas"
        actions={(
          <Link
            to="/communities/mine/new"
            aria-label={t("Criar comunidade")}
            className={iconButtonClass()}
          >
            <PlusIcon />
          </Link>
        )}
      />}
      <CommunityUpdateNotice />
      <CommunityDownloadBanner download={download} onCancel={cancelDownload} />
      {downloadError ? <p role="alert" className="px-4 py-2 text-sm text-danger">{downloadError}</p> : null}
      {embedded ? (
        <div className="flex justify-end border-b border-line px-4 py-3">
          <Link to="/communities/mine/new" className="inline-flex h-9 items-center rounded-full bg-pine px-4 text-xs font-semibold text-white hover:bg-pine-dark">Criar comunidade</Link>
        </div>
      ) : null}

      <section className="px-4 py-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Salvas neste aparelho</h2>
        {mine.length === 0 ? (
          <p className="mt-3 text-sm text-ink-soft">
            {t("Nenhuma comunidade criada ainda. Use o botão Criar no topo.")}
          </p>
        ) : (
          <ul className="mt-2">
            {mine.map((community) => {
              const isOpen = community.id === active.id;
              return (
                <li key={community.id} className="border-b border-line/80 last:border-b-0">
                  <div className="flex min-h-14 items-center gap-3 py-3">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.9375rem] font-medium text-ink">
                        {community.nome}
                        {isOpen ? ` · ${t("Aberta")}` : ""}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-ink-soft">
                        Código {community.codigo}
                        {community.descricao ? ` · ${community.descricao}` : ""}
                      </span>
                    </span>
                    <div className="flex shrink-0 items-center">
                      <Link
                        to={`/communities/mine/${encodeURIComponent(community.id)}`}
                        aria-label={t("Ver {name}", { name: community.nome })}
                        title={t("Ver comunidade")}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-teal-500 hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                      >
                        <EyeIcon />
                      </Link>
                      <Link
                        to={`/communities/mine/${encodeURIComponent(community.id)}/edit`}
                        aria-label={t("Editar {name}", { name: community.nome })}
                        title={t("Editar")}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-pine hover:bg-paper hover:text-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                      >
                        <EditIcon />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setConfirmId(community.id)}
                        aria-label={t("Excluir {name}", { name: community.nome })}
                        title={t("Excluir")}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-danger hover:bg-danger-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {confirming ? (
        <DeleteCommunityDialog
          t={t}
          community={confirming}
          onCancel={() => setConfirmId("")}
          onConfirm={() => removeCommunity(confirming)}
        />
      ) : null}
    </>
  );
}

function DeleteCommunityDialog({ t, community, onCancel, onConfirm }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 p-4"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="excluir-comunidade-titulo"
        aria-describedby="excluir-comunidade-texto"
        className="w-full max-w-sm rounded-2xl border border-line bg-card p-4 text-ink shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="excluir-comunidade-titulo" className="text-base font-semibold text-ink">
          {t("Confirmar exclusão")}
        </h2>
        <p id="excluir-comunidade-texto" className="mt-2 text-sm leading-relaxed text-ink">
          {t("Excluir {name}? Esta ação não pode ser desfeita.", { name: community.nome })}
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-danger/40 px-4 text-sm font-medium text-danger hover:bg-danger-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
          >
            {t("Excluir")}
          </button>
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-xl bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
          >
            {t("Cancelar")}
          </button>
        </div>
      </div>
    </div>,
    document.body,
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

function EyeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
    </svg>
  );
}
