import { useEffect, useMemo, useState } from "react";
import { applySongCatalog } from "@/api/songs.js";
import { COMMUNITY_EVENT, getActiveCommunity } from "@/lib/communities.js";
import {
  COMMUNITY_VERSION_EVENT,
  applyCommunityRelease,
  messageForCommunityVersionError,
  readCommunityRelease,
} from "@/lib/communityVersions.js";
import { clearOfflineAudio, syncOfflineAudio } from "@/lib/pwa.js";
import { useShowVersionNotes } from "@/lib/versionsPreference.js";

export default function CommunityUpdateNotice() {
  const showVersionNotes = useShowVersionNotes();
  const [tick, setTick] = useState(0);
  const [error, setError] = useState("");
  const active = useMemo(() => getActiveCommunity(), [tick]);
  const release = useMemo(() => readCommunityRelease(active.id), [active.id, tick]);

  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener(COMMUNITY_VERSION_EVENT, refresh);
    window.addEventListener(COMMUNITY_EVENT, refresh);
    return () => {
      window.removeEventListener(COMMUNITY_VERSION_EVENT, refresh);
      window.removeEventListener(COMMUNITY_EVENT, refresh);
    };
  }, []);

  if (!release.pendente || release.atualizacao === "automatica") return null;
  const latest = release.versoes.at(-1);

  const update = () => {
    try {
      const result = applyCommunityRelease(active.id);
      if (result.songs) applySongCatalog(result.songs);
      if (result.incluiAudio) syncOfflineAudio();
      else clearOfflineAudio();
      setError("");
    } catch (err) {
      setError(messageForCommunityVersionError(err));
    }
  };

  return (
    <section className="border-b border-line bg-paper px-4 py-3" aria-live="polite">
      <p className="text-sm font-semibold text-ink">Versão {release.versaoAtual} de {active.nome}</p>
      <p className="mt-0.5 text-xs text-ink-soft">Há uma atualização desta comunidade neste aparelho.</p>
      {latest?.notas ? <p className="mt-2 text-sm text-ink">{latest.notas}</p> : null}
      <button
        type="button"
        onClick={update}
        className="mt-3 inline-flex h-10 items-center justify-center rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
      >
        Atualizar
      </button>
      {error ? <p role="alert" className="mt-2 text-sm text-danger">{error}</p> : null}
    </section>
  );
}
