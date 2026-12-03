import { useState } from "react";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import BetaBadge from "@/components/BetaBadge.jsx";
import { createSharedData, importSharedData, validateSharedData } from "@/lib/sharing.js";

const buttonClass =
  "inline-flex min-h-10 items-center justify-center rounded-xl bg-pine px-4 py-2 text-sm font-medium text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";
const secondaryButtonClass =
  "inline-flex min-h-10 items-center justify-center rounded-xl border border-line bg-card px-4 py-2 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";

function createBackupFile() {
  const data = createSharedData(localStorage);
  return new File([JSON.stringify(data, null, 2)], "coletanea-favoritos-configuracoes.json", {
    type: "application/json",
  });
}

export default function SharingPage() {
  const appUrl = new URL(import.meta.env.BASE_URL || "/", `${window.location.origin}/`).href;
  const localAddress = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [importData, setImportData] = useState(null);
  const [favoritesMode, setFavoritesMode] = useState("merge");
  const [importSettings, setImportSettings] = useState(false);

  const clearFeedback = () => {
    setMessage("");
    setError("");
  };

  const copyLink = async () => {
    clearFeedback();
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Área de transferência indisponível.");
      await navigator.clipboard.writeText(appUrl);
      setMessage("Link copiado.");
    } catch (copyError) {
      console.error("Falha ao copiar link:", copyError);
      setError("Não foi possível copiar. Selecione e copie o endereço exibido.");
    }
  };

  const shareApp = async () => {
    clearFeedback();
    try {
      await navigator.share({ title: "Coletânea de Louvor", url: appUrl });
    } catch (shareError) {
      if (shareError.name === "AbortError") return;
      console.error("Falha ao compartilhar aplicativo:", shareError);
      setError("Não foi possível compartilhar o link. Tente copiá-lo.");
    }
  };

  const downloadBackup = () => {
    clearFeedback();
    try {
      const file = createBackupFile();
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage("Arquivo preparado. Compartilhe-o apenas com quem você confiar.");
    } catch (backupError) {
      console.error("Falha ao criar arquivo de compartilhamento:", backupError);
      setError("Não foi possível criar o arquivo. Verifique os dados e o armazenamento do dispositivo.");
    }
  };

  const shareBackup = async () => {
    clearFeedback();
    try {
      const file = createBackupFile();
      const shareData = { files: [file], title: "Favoritos e configurações da Coletânea" };
      if (!navigator.share || !navigator.canShare?.(shareData)) {
        setError("Este dispositivo não compartilha arquivos diretamente. Baixe o arquivo e envie-o manualmente.");
        return;
      }
      await navigator.share(shareData);
    } catch (shareError) {
      if (shareError.name === "AbortError") return;
      console.error("Falha ao compartilhar arquivo:", shareError);
      setError("Não foi possível compartilhar o arquivo. Tente baixá-lo.");
    }
  };

  const selectFile = async (event) => {
    clearFeedback();
    setImportData(null);
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 128 * 1024) {
      setError("O arquivo é muito grande para ser importado.");
      return;
    }
    try {
      const data = validateSharedData(JSON.parse(await file.text()));
      setFavoritesMode("merge");
      setImportSettings(false);
      setImportData(data);
    } catch (fileError) {
      console.error("Falha ao ler arquivo de compartilhamento:", fileError);
      setError("Arquivo inválido ou incompatível. Selecione um arquivo exportado pela Coletânea.");
    }
  };

  const applyImport = () => {
    clearFeedback();
    try {
      importSharedData(localStorage, importData, { favoritesMode, importSettings });
      window.location.reload();
    } catch (importError) {
      console.error("Falha ao importar compartilhamento:", importError);
      setError(importError.message || "Não foi possível importar os dados.");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-pine-dark bg-pine px-4 text-white shadow-sm landscape-mobile:h-11">
        <Link
          to="/mais"
          aria-label="Voltar para Mais+"
          className="-ml-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <span aria-hidden className="text-xl leading-none">‹</span>
        </Link>
        <h1 className="min-w-0 truncate text-lg font-semibold">Compartilhamento</h1>
        <BetaBadge />
      </header>

      <div className="space-y-3 p-4">
        <section className="rounded-2xl border border-line bg-paper/60 p-4">
          <h2 className="text-sm font-semibold text-ink">Compartilhar o aplicativo</h2>
          <p className="mt-1 text-xs text-ink-soft">
            Escaneie o QR Code ou envie o link para abrir o app e instalá-lo no celular.
          </p>
          <div className="mx-auto mt-4 w-fit rounded-xl bg-white p-3">
            <QRCodeSVG value={appUrl} size={180} marginSize={4} title="QR Code para abrir o aplicativo" />
          </div>
          <p className="mt-3 break-all rounded-lg bg-card p-2 text-xs text-ink" aria-label="Link do aplicativo">{appUrl}</p>
          {localAddress ? (
            <p className="mt-2 text-xs text-ink-soft">
              Este endereço local não funciona em outros dispositivos. Compartilhe o app publicado na internet.
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={buttonClass} onClick={copyLink}>Copiar link</button>
            {navigator.share ? (
              <button type="button" className={secondaryButtonClass} onClick={shareApp}>Compartilhar link</button>
            ) : null}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-paper/60 p-4">
          <h2 className="text-sm font-semibold text-ink">Favoritos e configurações</h2>
          <p className="mt-1 text-xs text-ink-soft">
            Crie um arquivo com seus favoritos e preferências para enviar a outra pessoa ou guardar.
            Compartilhe apenas com quem você confiar. Os dados não são sincronizados automaticamente.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={buttonClass} onClick={downloadBackup}>Baixar arquivo</button>
            {navigator.share ? (
              <button type="button" className={secondaryButtonClass} onClick={shareBackup}>Compartilhar arquivo</button>
            ) : null}
          </div>
          <div className="mt-4 border-t border-line pt-4">
            <h3 className="text-sm font-semibold text-ink">Importar arquivo</h3>
            <p className="mt-1 text-xs text-ink-soft">
              Abra Compartilhamento no dispositivo onde deseja usar os dados e selecione o arquivo recebido.
            </p>
            <input
              type="file"
              accept=".json,application/json"
              aria-label="Selecionar arquivo de favoritos e configurações"
              onChange={selectFile}
              className="mt-3 block w-full text-sm text-ink-soft file:mr-3 file:rounded-lg file:border-0 file:bg-card file:px-3 file:py-2 file:text-sm file:font-medium file:text-ink"
            />
            {importData ? (
              <div className="mt-4 space-y-3 rounded-xl border border-line bg-card p-3">
                <p className="text-sm text-ink">Arquivo válido: {importData.favorites.length} favorito(s).</p>
                <fieldset className="space-y-2 text-sm text-ink">
                  <legend className="mb-1 font-medium">Como importar os favoritos?</legend>
                  {[
                    ["merge", "Juntar aos favoritos existentes"],
                    ["replace", "Substituir os favoritos existentes"],
                    ["skip", "Não importar favoritos"],
                  ].map(([value, label]) => (
                    <label key={value} className="flex items-center gap-2">
                      <input type="radio" name="favorites-mode" value={value} checked={favoritesMode === value} onChange={() => setFavoritesMode(value)} className="accent-pine" />
                      {label}
                    </label>
                  ))}
                </fieldset>
                <label className="flex items-start gap-2 text-sm text-ink">
                  <input type="checkbox" checked={importSettings} onChange={(event) => setImportSettings(event.target.checked)} className="mt-1 accent-pine" />
                  Substituir minhas configurações pelas do arquivo
                </label>
                <p className="text-xs text-ink-soft">Ao confirmar, o aplicativo será recarregado para aplicar os dados.</p>
                <button type="button" className={buttonClass} onClick={applyImport}>Confirmar importação</button>
              </div>
            ) : null}
          </div>
        </section>
        {message ? <p role="status" className="text-sm text-ink">{message}</p> : null}
        {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
      </div>
    </>
  );
}
