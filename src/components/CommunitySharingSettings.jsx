import { useEffect, useMemo, useState } from "react";
import { AdminSectionTitle } from "@/components/AdminConfigBadge.jsx";
import { useI18n } from "@/lib/i18n.js";
import { canAdministerCommunity } from "@/lib/communityAccess.js";
import { COMMUNITY_EVENT, getActiveCommunity, isBuiltInCommunity, listCommunities } from "@/lib/communities.js";
import {
  COMMUNITY_VERSION_EVENT,
  readCommunityRelease,
  setCommunitySharingEnabled,
} from "@/lib/communityVersions.js";

export default function CommunitySharingSettings({ showBuiltInNote = true, communityId } = {}) {
  const { t } = useI18n();
  const [tick, setTick] = useState(0);
  const active = useMemo(() => {
    if (communityId) return listCommunities().find((item) => item.id === communityId) || getActiveCommunity();
    return getActiveCommunity();
  }, [communityId, tick]);
  const canAdminister = useMemo(() => canAdministerCommunity(active), [active]);
  const release = useMemo(() => readCommunityRelease(active.id), [active.id, tick]);
  const builtIn = isBuiltInCommunity(active);

  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener(COMMUNITY_EVENT, refresh);
    window.addEventListener(COMMUNITY_VERSION_EVENT, refresh);
    return () => {
      window.removeEventListener(COMMUNITY_EVENT, refresh);
      window.removeEventListener(COMMUNITY_VERSION_EVENT, refresh);
    };
  }, []);

  if (builtIn && showBuiltInNote) {
    return (
      <section className="rounded-2xl border border-line bg-paper/60 p-4">
        <h2 className="text-sm font-semibold text-ink">{t("Compartilhamento")}</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          {t("Na coletânea principal, o código e o QR Code ficam sempre disponíveis em Compartilhar e em Comunidades.")}
        </p>
      </section>
    );
  }

  if (!canAdminister) {
    return (
      <section className="rounded-2xl border border-line bg-paper/60 p-4">
        <h2 className="text-sm font-semibold text-ink">{t("Compartilhamento")}</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          {t("O compartilhamento desta comunidade é definido pelo administrador.")}
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-line bg-paper/60 p-4">
      <SharingRow
        checked={release.compartilhamentoHabilitado}
        onChange={(enabled) => setCommunitySharingEnabled(active.id, enabled)}
        title={t("Compartilhamento")}
        description={t("Permite que outras pessoas encontrem {name} pelo código ou QR Code em Comunidades.", {
          name: active.nome,
        })}
        t={t}
      />
    </section>
  );
}

function SharingRow({ checked, onChange, title, description, t }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0 flex-1">
        <AdminSectionTitle title={title} className="mb-1" />
        <p className="text-xs leading-relaxed text-ink-soft">{description}</p>
        {!checked ? (
          <p className="mt-2 text-xs font-medium text-ink-soft">
            {t("Desligado: código e QR Code não aparecem em Comunidades nem em Compartilhar.")}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-line transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
          checked ? "bg-pine" : "bg-card"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full shadow transition-transform ${
            checked ? "translate-x-[1.5rem] bg-white" : "translate-x-1 bg-ink-soft"
          }`}
        />
      </button>
    </div>
  );
}