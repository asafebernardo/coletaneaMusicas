import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppQrCode from "@/components/AppQrCode.jsx";
import PageHeader from "@/components/PageHeader.jsx";
import { useMenuBackNavigation } from "@/lib/menuBack.js";
import { useI18n } from "@/lib/i18n.js";
import {
  COMMUNITY_EVENT,
  communityMarkSrc,
  communityQrValue,
  communityShareUrl,
  useActiveCommunity,
} from "@/lib/communities.js";
import {
  COMMUNITY_VERSION_EVENT,
  isCommunitySharingVisible,
  readCommunityRelease,
} from "@/lib/communityVersions.js";

const buttonClass =
  "inline-flex min-h-10 items-center justify-center rounded-xl bg-pine px-4 py-2 text-sm font-medium text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";
const secondaryButtonClass =
  "inline-flex min-h-10 items-center justify-center rounded-xl border border-line bg-card px-4 py-2 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine";

export default function SharingPage() {
  const { t } = useI18n();
  const { backTo, backLabel } = useMenuBackNavigation();
  const community = useActiveCommunity();
  const [tick, setTick] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener(COMMUNITY_EVENT, refresh);
    window.addEventListener(COMMUNITY_VERSION_EVENT, refresh);
    return () => {
      window.removeEventListener(COMMUNITY_EVENT, refresh);
      window.removeEventListener(COMMUNITY_VERSION_EVENT, refresh);
    };
  }, []);

  const release = useMemo(() => readCommunityRelease(community.id), [community.id, tick]);
  const sharingVisible = useMemo(
    () => isCommunitySharingVisible(community, release),
    [community, release],
  );
  const logoSrc = useMemo(() => communityMarkSrc(community.id), [community.id, tick]);
  const qrValue = communityQrValue(community.codigo);
  const shareUrl = communityShareUrl(community.codigo, community.homePadrao);

  const clearFeedback = () => {
    setMessage("");
    setError("");
  };

  const copyText = async (text, successKey) => {
    clearFeedback();
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard_unavailable");
      await navigator.clipboard.writeText(text);
      setMessage(t(successKey));
    } catch (copyError) {
      console.error("Falha ao copiar:", copyError);
      setError(t("Não foi possível copiar. Selecione e copie o endereço exibido."));
    }
  };

  const shareCommunity = async () => {
    clearFeedback();
    try {
      await navigator.share({
        title: community.nome,
        text: t("Comunidade {name} — código {code}", { name: community.nome, code: community.codigo }),
        url: shareUrl,
      });
    } catch (shareError) {
      if (shareError.name === "AbortError") return;
      console.error("Falha ao compartilhar comunidade:", shareError);
      setError(t("Não foi possível compartilhar o link. Tente copiá-lo."));
    }
  };

  return (
    <>
      <PageHeader
        title="Compartilhar comunidade"
        subtitle="Código e QR Code para outro aparelho entrar"
        backTo={backTo}
        backLabel={backLabel}
      />

      <div className="p-4">
        {sharingVisible ? (
          <section className="rounded-2xl border border-line bg-paper/60 p-4">
            <h2 className="text-sm font-semibold text-ink">{community.nome}</h2>
            <p className="mt-1 text-xs text-ink-soft">
              {t("Escaneie o QR Code ou envie o código para abrir esta comunidade em outro aparelho.")}
            </p>
            <div className="mx-auto mt-4 w-fit rounded-xl bg-white p-3">
              <AppQrCode
                value={qrValue}
                size={180}
                marginSize={4}
                title={t("QR Code da comunidade {name}", { name: community.nome })}
                logoSrc={logoSrc}
              />
            </div>
            <p className="mt-4 text-center font-mono text-lg font-semibold tracking-[0.18em] text-ink" aria-label={t("Código da comunidade")}>
              {community.codigo}
            </p>
            <p className="mt-3 break-all rounded-lg bg-card p-2 text-xs text-ink" aria-label={t("Link da comunidade")}>
              {shareUrl}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={buttonClass} onClick={() => copyText(community.codigo, "Código copiado.")}>
                {t("Copiar código")}
              </button>
              <button type="button" className={secondaryButtonClass} onClick={() => copyText(shareUrl, "Link copiado.")}>
                {t("Copiar link")}
              </button>
              {navigator.share ? (
                <button type="button" className={secondaryButtonClass} onClick={shareCommunity}>
                  {t("Compartilhar link")}
                </button>
              ) : null}
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-line bg-paper/60 p-4">
            <h2 className="text-sm font-semibold text-ink">{community.nome}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {t("O compartilhamento desta comunidade está desativado. Ative em Comunidades → Configurações da comunidade para exibir o código e o QR Code.")}
            </p>
            <Link
              to="/communities/configuracoes"
              className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              {t("Abrir configurações da comunidade")}
            </Link>
          </section>
        )}
        {message ? <p role="status" className="mt-3 text-sm text-ink">{message}</p> : null}
        {error ? <p role="alert" className="mt-3 text-sm text-danger">{error}</p> : null}
      </div>
    </>
  );
}
