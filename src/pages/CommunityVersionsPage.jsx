import { useEffect, useMemo, useState } from "react";
import PageHeader from "@/components/PageHeader.jsx";
import { applySongCatalog } from "@/api/songs.js";
import { getActiveCommunity } from "@/lib/communities.js";
import {
  COMMUNITY_VERSION_EVENT,
  applyCommunityRelease,
  messageForCommunityVersionError,
  publishCommunityVersion,
  readCommunityRelease,
  setCommunityChangePublished,
  setCommunityDraftNotes,
} from "@/lib/communityVersions.js";
import { clearOfflineAudio, syncOfflineAudio } from "@/lib/pwa.js";

const TYPE_LABEL = {
  criada: "Inclusão",
  alterada: "Alteração",
  removida: "Remoção",
};

export default function CommunityVersionsPage() {
  const [tick, setTick] = useState(0);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const active = useMemo(() => getActiveCommunity(), [tick]);
  const release = useMemo(() => readCommunityRelease(active.id), [active.id, tick]);

  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener(COMMUNITY_VERSION_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(COMMUNITY_VERSION_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const selected = release.alteracoes.some((change) => change.publicar);
  const deliver = (result) => {
    if (result?.songs) applySongCatalog(result.songs);
    if (result?.incluiAudio) syncOfflineAudio();
    else if (result?.songs) clearOfflineAudio();
  };

  const publish = () => {
    setError("");
    setStatus("");
    try {
      const result = publishCommunityVersion(active.id);
      deliver(result);
      setStatus(
        result.applied
          ? `Versão ${result.versao} gerada e aplicada em ${active.nome}.`
          : `Versão ${result.versao} gerada. Quem atualiza manualmente ainda precisa confirmar.`,
      );
    } catch (err) {
      setError(messageForCommunityVersionError(err));
    }
  };

  const apply = () => {
    setError("");
    setStatus("");
    try {
      const result = applyCommunityRelease(active.id);
      deliver(result);
      setStatus(`Versão ${result.versao} aplicada neste aparelho.`);
    } catch (err) {
      setError(messageForCommunityVersionError(err));
    }
  };

  return (
    <>
      <PageHeader
        title="Versionamento"
        subtitle={`Versões de ${active.nome}`}
        backTo="/communities"
        backLabel="Voltar para Comunidades"
      />
      <div className="space-y-5 px-4 py-4">
        <section className="rounded-2xl border border-line bg-paper/60 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Comunidade aberta</p>
          <h2 className="mt-1 text-base font-semibold text-ink">{active.nome}</h2>
          <p className="mt-1 text-sm text-ink-soft">
            {release.versaoAtual
              ? `Última versão gerada: ${release.versaoAtual}. Aplicada neste aparelho: ${release.aplicada || "nenhuma"}.`
              : "Nenhuma versão desta comunidade foi gerada ainda."}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-ink-soft">
            Isto é a versão da comunidade, separada do menu Versões do aplicativo. A alteração fica em rascunho até ser publicada.
          </p>
          {release.pendente ? (
            <button
              type="button"
              onClick={apply}
              className="mt-3 inline-flex h-10 items-center justify-center rounded-xl border border-line bg-card px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              Aplicar versão {release.versaoAtual}
            </button>
          ) : null}
        </section>

        <section className="rounded-2xl border border-line bg-paper/60 p-4">
          <h2 className="text-sm font-semibold text-ink">Alterações do rascunho</h2>
          <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
            Desmarque o que deve ficar de fora desta versão. Se uma música tiver outra alteração marcada, ela entra com o conteúdo atual do rascunho.
          </p>
          {release.alteracoes.length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">Nenhuma alteração aguardando publicação.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {release.alteracoes.map((change) => (
                <li key={change.id} className="rounded-xl border border-line bg-card px-3 py-2">
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-pine"
                      checked={change.publicar}
                      aria-label={`Publicar ${change.titulo}`}
                      onChange={(event) => {
                        setCommunityChangePublished(active.id, change.id, event.target.checked);
                        setError("");
                      }}
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-ink">
                        {TYPE_LABEL[change.tipo] || "Alteração"} · {change.titulo}
                      </span>
                      <span className="mt-0.5 block text-xs text-ink-soft">{change.detalhes.join(" · ")}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}

          <label className="mt-4 block text-sm font-medium text-ink" htmlFor="nota-versao">
            Nota da versão
          </label>
          <textarea
            id="nota-versao"
            value={release.notas}
            onChange={(event) => {
              setError("");
              try {
                setCommunityDraftNotes(active.id, event.target.value);
              } catch (err) {
                setError(messageForCommunityVersionError(err));
              }
            }}
            maxLength={2000}
            placeholder="O que muda para quem faz parte desta comunidade"
            className="mt-2 min-h-24 w-full rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={publish}
              disabled={!selected}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
            >
              Gerar versão
            </button>
          </div>
          <p className="mt-2 text-xs text-ink-soft">
            Sem gerar a versão, as alterações continuam só no rascunho. A prévia de áudio entra se estiver ligada em Geral.
          </p>
          {error ? <p role="alert" className="mt-3 text-sm text-danger">{error}</p> : null}
          {status ? <p role="status" className="mt-3 text-sm text-ink">{status}</p> : null}
        </section>

        <section>
          <h2 className="text-sm font-semibold text-ink">Versões publicadas</h2>
          {release.versoes.length === 0 ? (
            <p className="mt-2 text-sm text-ink-soft">A primeira versão gerada aparece aqui.</p>
          ) : (
            <ol className="mt-3 space-y-3">
              {[...release.versoes].reverse().map((version) => (
                <li key={version.versao} className="rounded-2xl border border-line bg-card p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-base font-semibold text-ink">Versão {version.versao}</h3>
                    <p className="text-xs text-ink-soft">{formatWhen(version.publicadaEm)}</p>
                  </div>
                  <p className="mt-1 text-xs text-ink-soft">
                    {version.incluiAudio ? "Com prévias de áudio" : "Letras, cifras e vozes"}
                    {version.versao === release.aplicada ? " · Aplicada neste aparelho" : ""}
                  </p>
                  {version.notas ? <p className="mt-2 text-sm text-ink">{version.notas}</p> : null}
                  <ul className="mt-2 space-y-1">
                    {version.alteracoes.map((change, index) => (
                      <li key={`${version.versao}-${index}`} className="text-xs text-ink-soft">
                        {TYPE_LABEL[change.tipo] || "Alteração"}: {change.titulo}
                        {change.detalhes?.length ? ` (${change.detalhes.join(", ")})` : ""}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}

function formatWhen(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}
