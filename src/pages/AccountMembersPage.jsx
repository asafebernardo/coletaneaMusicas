import { useMemo } from "react";
import PageHeader from "@/components/PageHeader.jsx";
import { useI18n } from "@/lib/i18n.js";
import { listCommunities } from "@/lib/communities.js";
import { readCommunityMembers } from "@/lib/communityMembers.js";

export default function AccountMembersPage({ embedded = false }) {
  const { t } = useI18n();
  const communities = useMemo(
    () => listCommunities().filter((community) => community.origem === "local"),
    [],
  );

  return (
    <>
      {embedded ? null : <PageHeader title="Membros e acessos" subtitle="Membros das comunidades que você criou" backTo="/account" backLabel="Voltar para Minha conta" />}
      {communities.map((community) => {
        const members = readCommunityMembers(community);
        return (
          <section key={community.id} className="border-b border-line/80 last:border-b-0">
            <div className="border-b border-line bg-paper px-4 py-3">
              <h2 className="text-sm font-semibold text-ink">{community.nome}</h2>
              <p className="mt-0.5 text-xs text-ink-soft">{t("{count} membros", { count: members.length })}</p>
            </div>
            <ul>
              {members.map((member) => (
                <li key={member.id} className="flex min-h-14 items-center gap-3 border-b border-line/70 px-4 py-3 last:border-b-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pine/10 text-sm font-semibold text-pine" aria-hidden="true">
                    {String(member.nome).charAt(0).toLocaleUpperCase("pt-BR")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{member.nome === "Você" ? t("Você") : member.nome}</span>
                    <span className="mt-0.5 block truncate text-xs text-ink-soft">{member.papel === "criador" ? t("Criador") : t("Participante")}</span>
                  </span>
                  <span className="rounded-full bg-paper px-2.5 py-1 text-[0.6875rem] font-medium text-ink-soft">{member.papel === "criador" ? t("Proprietário") : t("Participante")}</span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
