import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import CommunityMembersDialog from "@/components/CommunityMembersDialog.jsx";
import CommunityStatGrid from "@/components/CommunityStatGrid.jsx";
import PageHeader from "@/components/PageHeader.jsx";
import { useI18n } from "@/lib/i18n.js";
import {
  countSongContent,
  listCommunities,
  readCommunitySongs,
  readCommunitySummary,
} from "@/lib/communities.js";
import { readCommunityMembers } from "@/lib/communityMembers.js";

export default function CommunityDetailPage() {
  const { t } = useI18n();
  const { communityId } = useParams();
  const [showMembers, setShowMembers] = useState(false);
  const community = useMemo(
    () => listCommunities().find((item) => item.id === communityId) || null,
    [communityId],
  );
  const counts = useMemo(() => {
    if (!community) return null;
    const summary = readCommunitySummary(community.id);
    if (summary?.counts) return summary.counts;
    return countSongContent(readCommunitySongs(community.id));
  }, [community]);
  const members = useMemo(
    () => (community ? readCommunityMembers(community) : []),
    [community],
  );

  if (!community || community.origem !== "local") {
    return (
      <>
        <PageHeader
          title="Ver comunidade"
          backTo="/communities/minhas"
          backLabel="Voltar para Minhas comunidades"
        />
        <p className="px-4 py-4 text-sm text-ink-soft">{t("Comunidade não encontrada.")}</p>
      </>
    );
  }

  const participantLabel = t(
    members.length === 1 ? "{count} participante" : "{count} participantes",
    { count: members.length },
  );

  return (
    <>
      <PageHeader
        title={community.nome}
        subtitle={t("Código {code}", { code: community.codigo })}
        backTo="/communities/minhas"
        backLabel="Voltar para Minhas comunidades"
      />

      <section className="border-b border-line px-4 py-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
          {t("Repertório")}
        </h2>
        <CommunityStatGrid counts={counts} />
      </section>

      <section className="px-4 py-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
          {t("Pessoas")}
        </h2>
        <ul className="mt-2">
          <li className="border-b border-line/80">
            <button
              type="button"
              onClick={() => setShowMembers(true)}
              className="flex min-h-14 w-full items-center justify-between gap-3 py-3 text-left hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              <span className="min-w-0">
                <span className="block truncate text-[0.9375rem] font-medium text-ink">
                  {t("Participantes")}
                </span>
                <span className="mt-0.5 block truncate text-xs text-ink-soft">
                  {participantLabel}
                </span>
              </span>
              <span aria-hidden className="text-lg leading-none text-ink-soft">›</span>
            </button>
          </li>
        </ul>
      </section>

      {showMembers ? (
        <CommunityMembersDialog members={members} onClose={() => setShowMembers(false)} />
      ) : null}
    </>
  );
}
