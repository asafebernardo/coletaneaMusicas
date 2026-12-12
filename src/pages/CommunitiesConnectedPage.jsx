import CommunityDownloadBanner from "@/components/CommunityDownloadBanner.jsx";
import CommunityQrScanButton from "@/components/CommunityQrScanButton.jsx";
import CommunityQrScannerDialog from "@/components/CommunityQrScannerDialog.jsx";
import CommunityUpdateNotice from "@/components/CommunityUpdateNotice.jsx";
import PageHeader from "@/components/PageHeader.jsx";
import { useI18n } from "@/lib/i18n.js";
import { useCommunitySwitcher } from "@/lib/useCommunitySwitcher.js";

export default function CommunitiesConnectedPage() {
  const { t } = useI18n();
  const {
    communities,
    active,
    query,
    setQuery,
    searchError,
    searchMessage,
    downloadError,
    download,
    scanning,
    setScanning,
    cameraError,
    setCameraError,
    startQrScan,
    videoRef,
    openCommunity,
    cancelDownload,
    onSearch,
  } = useCommunitySwitcher();

  const canSwitch = communities.length > 1;

  return (
    <>
      <PageHeader
        title="Conectadas"
        subtitle="Buscar por código, QR Code e trocar de comunidade"
        backTo="/communities"
        backLabel="Voltar para Comunidades"
        actions={(
          <CommunityQrScanButton
            disabled={Boolean(download) || scanning}
            error={cameraError}
            onScan={startQrScan}
            onConsumedError={() => setCameraError("")}
          />
        )}
      />
      <p className="border-b border-line bg-paper px-4 py-2 text-xs text-ink-soft">
        {t("Comunidade: {name}", { name: active.nome })}
      </p>
      <CommunityUpdateNotice />
      <CommunityDownloadBanner download={download} onCancel={cancelDownload} />
      {downloadError ? <p role="alert" className="px-4 py-2 text-sm text-danger">{downloadError}</p> : null}

      <section className="border-b border-line px-4 py-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Buscar comunidade</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          {t("Escreva o código da comunidade.")}
        </p>
        <form onSubmit={onSearch} className="mt-3 flex items-center gap-2">
          <label htmlFor="busca-comunidade" className="sr-only">Código da comunidade</label>
          <input
            id="busca-comunidade"
            className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 font-mono text-sm uppercase tracking-[0.14em] text-ink placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
            value={query}
            onChange={(event) => setQuery(event.target.value.toUpperCase())}
            placeholder="Código da comunidade"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            maxLength={40}
          />
          <button
            type="submit"
            disabled={Boolean(download) || scanning}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
          >
            Buscar
          </button>
        </form>
        {searchError ? <p role="alert" className="mt-2 text-sm text-danger">{searchError}</p> : null}
        {searchMessage ? <p role="status" className="mt-2 text-sm text-ink">{searchMessage}</p> : null}
      </section>

      <section className="px-4 py-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Comunidades neste aparelho</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          A troca só conclui quando músicas, letras e cifras estiverem baixadas.
        </p>
        {communities.length === 0 ? (
          <p className="mt-3 text-sm text-ink-soft">Nenhuma comunidade encontrada.</p>
        ) : (
          <ul className="mt-2">
            {communities.map((community) => {
              const isActive = community.id === active.id;
              const body = (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="truncate text-[0.9375rem] font-medium text-ink">{community.nome}</span>
                      {community.origem === "local" ? (
                        <span className="inline-flex shrink-0 items-center rounded-md bg-pine/12 px-1.5 py-0.5 text-[0.625rem] font-semibold text-pine">
                          {t("Criada por mim")}
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-ink-soft">
                      Código {community.codigo}
                      {community.descricao ? ` · ${community.descricao}` : ""}
                    </span>
                  </span>
                  {isActive ? null : (
                    <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-medium text-pine">
                      {t("Acessar")}
                      <span aria-hidden className="text-lg leading-none">›</span>
                    </span>
                  )}
                </>
              );
              return (
                <li key={community.id} className="border-b border-line/80 last:border-b-0">
                  {isActive ? (
                    <div className="flex min-h-14 w-full items-center justify-between gap-3 py-3 text-left">
                      {body}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void openCommunity(community)}
                      disabled={Boolean(download)}
                      className="flex min-h-14 w-full items-center justify-between gap-3 py-3 text-left hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
                    >
                      {body}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {!canSwitch ? (
          <p className="mt-3 text-sm text-ink-soft">
            Crie outra comunidade em Minhas comunidades para poder trocar.
          </p>
        ) : null}
      </section>

      <CommunityQrScannerDialog
        open={scanning}
        videoRef={videoRef}
        onClose={() => setScanning(false)}
      />
    </>
  );
}
