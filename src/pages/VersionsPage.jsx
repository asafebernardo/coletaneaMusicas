import { useState } from "react";
import { APP_VERSION, formatReleaseDate, RELEASES } from "@/data/releases.js";
import PageHeader from "@/components/PageHeader.jsx";
import { forceAppUpdate } from "@/lib/pwa.js";

export default function VersionsPage() {
  const [updateStatus, setUpdateStatus] = useState("");
  const [updateMessage, setUpdateMessage] = useState("");

  const handleUpdate = async () => {
    setUpdateStatus("atualizando");
    setUpdateMessage("");
    try {
      await forceAppUpdate();
      setUpdateStatus("ok");
      setUpdateMessage("Cache atualizado. O aplicativo será recarregado.");
    } catch (error) {
      setUpdateStatus("error");
      setUpdateMessage("Não foi possível atualizar o cache do aplicativo.");
    }
  };

  return (
    <>
      <PageHeader
        title="Versões"
        subtitle="Histórico de atualizações do aplicativo"
        backTo="/mais"
        backLabel="Voltar para Mais+"
        actions={
          <button
            type="button"
            disabled={updateStatus === "atualizando"}
            onClick={handleUpdate}
            className={`inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2 text-sm font-medium text-ink hover:bg-paper/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60 ${updateStatus === "atualizando" ? "opacity-70 cursor-not-allowed" : ""}`}
          >
            Atualizar aplicativo
          </button>
        }
      />

      <div className="space-y-3 p-4">
        {updateStatus === "ok" && updateMessage ? (
          <p role="status" className="px-4 py-2 rounded-xl border border-pine/20 bg-pine/10 text-sm text-pine text-pine/90">
            {updateMessage}
          </p>
        ) : null}
        {updateStatus === "error" && updateMessage ? (
          <p role="alert" className="px-4 py-2 rounded-xl border border-danger/30 bg-danger-soft text-sm text-danger text-danger/90">
            {updateMessage}
          </p>
        ) : null}
        {RELEASES.map((release) => {
          const current = release.versao === APP_VERSION;
          return (
            <section
              key={release.versao}
              aria-label={`Versão ${release.versao}`}
              className="rounded-2xl border border-line bg-paper/60 p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-ink">Versão {release.versao}</h2>
                {current ? (
                  <span className="rounded-full bg-pine px-2 py-0.5 text-[0.6875rem] font-semibold text-white">
                    Atual
                  </span>
                ) : null}
                <span className="ml-auto text-xs text-ink-soft">
                  {formatReleaseDate(release.data)}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-ink">{release.titulo}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-snug text-ink-soft">
                {release.notas.map((nota) => (
                  <li key={nota}>{nota}</li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
