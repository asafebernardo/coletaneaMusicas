import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";

const buttonClass =
  "inline-flex min-h-10 items-center justify-center rounded-xl bg-pine px-4 py-2 text-sm font-medium text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";
const secondaryButtonClass =
  "inline-flex min-h-10 items-center justify-center rounded-xl border border-line bg-card px-4 py-2 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";

export default function SharingPage() {
  const { state } = useLocation();
  const returnToHome = state?.returnTo === "/";
  const appUrl = new URL(import.meta.env.BASE_URL || "/", `${window.location.origin}/`).href;
  const localAddress = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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

  return (
    <>
      <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-pine-dark bg-pine px-4 text-white shadow-sm landscape-mobile:h-11">
        <Link
          to={returnToHome ? "/" : "/mais"}
          aria-label={returnToHome ? "Voltar para Louvor" : "Voltar para Mais+"}
          className="-ml-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <span aria-hidden className="text-xl leading-none">‹</span>
        </Link>
        <h1 className="min-w-0 truncate text-lg font-semibold">Compartilhar aplicativo</h1>
      </header>

      <div className="p-4">
        <section className="rounded-2xl border border-line bg-paper/60 p-4">
          <h2 className="text-sm font-semibold text-ink">Abra o app em outro dispositivo</h2>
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
        {message ? <p role="status" className="text-sm text-ink">{message}</p> : null}
        {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
      </div>
    </>
  );
}
