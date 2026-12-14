import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader.jsx";
import { useI18n } from "@/lib/i18n.js";
import { GOOGLE_ACCOUNT_EVENT, readGoogleAccount, writeGoogleAccount } from "@/lib/googleAccount.js";
import { useCustomerPlan } from "@/lib/customerPlan.js";

const PLANS = [
  {
    id: "teste-gratuito",
    name: "Teste gratuito",
    prices: { temporary: "Grátis por 30 dias" },
    audience: "Para experimentar todos os recursos do Cantavi antes de escolher um plano.",
    adminDetails: [
      "Acesso temporário por 30 dias.",
      "Limites e funcionalidades seguem o plano Estúdio durante o teste.",
    ],
    features: [
      "Acesso por 30 dias a todas as funcionalidades do plano Estúdio.",
      "Até 10 comunidades, com possibilidade de contratar comunidades excedentes, e até 200 músicas por comunidade.",
      "Sem limite de membros e prévias de áudio acompanhando a quantidade de músicas de cada comunidade.",
      "Comunidades compartilhadas, links de convite e recursos ampliados para membros e músicas.",
      "Temas extras e personalizados para organizar as listas da comunidade.",
      "Prévias de áudio e mais armazenamento para áudios completos.",
      "Projeção completa com controle de slides, temas, fundos personalizados e modo palco.",
      "Chat IA com cotas mensais de uso.",
      "Suporte prioritário e recursos avançados de exportação e backup.",
    ],
  },
  {
    id: "essencial",
    name: "Essencial",
    prices: { monthly: "R$ 0", annual: "R$ 0" },
    audience: "Para quem quer organizar uma comunidade e acompanhar letras e cifras no celular.",
    adminDetails: [
      "1 comunidade.",
      "Até 30 músicas por comunidade.",
      "Até 3 usuários com acesso.",
      "Até 10 prévias de áudio.",
      "Sem acesso à projeção.",
    ],
    features: [
      "1 comunidade, com até 30 músicas.",
      "Até 3 usuários com acesso à comunidade.",
      "Até 10 prévias de áudio.",
      "Cifras básicas, com visualização e transposição de tom.",
      "Não inclui Chat IA.",
    ],
  },
  {
    id: "comunidade",
    name: "Comunidade",
    prices: { monthly: "R$ 29,90 / mês", annual: "R$ 249,00 / ano", lifetime: "R$ 360,00 · até 12x de R$ 30,00" },
    audience: "Para bandas, ministérios de louvor, corais e grupos que compartilham repertório e ensaiam juntos.",
    adminDetails: [
      "Até 3 comunidades.",
      "Até 100 músicas por comunidade.",
      "Membros sem limite definido.",
      "Até 100 prévias de áudio por comunidade.",
      "Projeção liberada.",
    ],
    features: [
      "Tudo do plano Essencial.",
      "Até 3 comunidades com livro compartilhado e links de convite separados para Letras e Cifras.",
      "Até 100 músicas por comunidade e sem limite de membros.",
      "Temas extras e personalizados para criar listas próprias da comunidade.",
      "Até 100 prévias de áudio por comunidade.",
      "Projeção completa com controle de slides, temas, fundos personalizados e modo palco.",
    ],
  },
  {
    id: "estudio",
    name: "Estúdio",
    prices: { monthly: "R$ 59,90 / mês", annual: "R$ 499,00 / ano", lifetime: "R$ 720,00 · até 12x de R$ 60,00" },
    audience: "Para líderes, regentes e grupos ativos que querem agilizar a criação de repertório e ter mais recursos.",
    adminDetails: [
      "Até 10 comunidades; comunidades excedentes podem ser contratadas à parte.",
      "Até 200 músicas por comunidade.",
      "Membros sem limite definido.",
      "Limite de prévias de áudio acompanha a quantidade de músicas da comunidade.",
      "Projeção liberada.",
    ],
    features: [
      "Tudo do plano Comunidade.",
      "Até 10 comunidades, com possibilidade de contratar comunidades excedentes.",
      "Até 200 músicas por comunidade, sem limite de membros.",
      "Temas extras e personalizados para organizar repertórios e listas da comunidade.",
      "Chat IA para montar repertórios e setlists, sugerir tons compatíveis, formatar cifras e divisões de vozes e responder dúvidas musicais.",
      "O Chat IA terá cotas mensais; eventual excedente dependerá do uso e das cotas estabelecidas.",
      "Limite de prévias de áudio ajustado à quantidade de músicas cadastradas em cada comunidade.",
      "Suporte a múltiplas comunidades.",
      "Suporte prioritário e recursos avançados de exportação e backup.",
    ],
  },
];

const PRICE_LABELS = {
  temporary: "Temporário",
  monthly: "Mensal",
  annual: "Anual",
  lifetime: "Vitalício",
};

export default function PlansPage({ embedded = false, adminMode = false }) {
  const { t } = useI18n();
  const [selectedPlanId, setSelectedPlanId] = useState(PLANS[0].id);
  const [displayMode, setDisplayMode] = useState(adminMode ? "admin" : "client");
  const [account, setAccount] = useState(readGoogleAccount);
  const [planNotice, setPlanNotice] = useState("");
  const { planId: currentPlanId } = useCustomerPlan();
  const selectedPlan = PLANS.find((plan) => plan.id === selectedPlanId) || PLANS[0];

  useEffect(() => {
    if (PLANS.some((plan) => plan.id === currentPlanId)) setSelectedPlanId(currentPlanId);
  }, [currentPlanId]);

  useEffect(() => {
    const sync = () => setAccount(readGoogleAccount());
    window.addEventListener(GOOGLE_ACCOUNT_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(GOOGLE_ACCOUNT_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const activatePlanForTesting = (billingPeriod) => {
    if (!embedded || !account?.connected) return;
    const nextAccount = {
      ...account,
      planId: selectedPlan.id,
      planName: selectedPlan.name,
      planBillingPeriod: billingPeriod,
      trialEndsAt: selectedPlan.id === "teste-gratuito"
        ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        : null,
    };
    writeGoogleAccount(nextAccount);
    setAccount(nextAccount);
    setPlanNotice(`Plano ${selectedPlan.name} (${PRICE_LABELS[billingPeriod]}) ativado nesta conta para teste.`);
  };

  return (
    <>
      {embedded ? null : (
        <PageHeader
          title="Plano e armazenamento"
          subtitle="Compare os planos do Cantavi"
          backTo="/account"
          backLabel="Voltar para Minha conta"
        />
      )}
      <div className="px-4 py-4">
        {adminMode ? (
          <div className="mb-5 flex justify-end">
            <div className="inline-flex rounded-full border border-line bg-paper p-1" role="group" aria-label={t("Visualização dos planos")}>
              {[{ id: "client", label: "Cliente" }, { id: "admin", label: "Admin" }].map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={displayMode === mode.id}
                  onClick={() => setDisplayMode(mode.id)}
                  className={`h-9 rounded-full px-4 text-xs font-semibold ${displayMode === mode.id ? "bg-pine text-white" : "text-ink-soft hover:text-ink"}`}
                >
                  {t(mode.label)}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <div className="mb-5 flex gap-1 overflow-x-auto border-b border-line" role="tablist" aria-label={t("Planos disponíveis")}>
          {PLANS.map((plan) => (
            <button
              key={plan.id}
              type="button"
              role="tab"
              aria-selected={selectedPlan.id === plan.id}
              onClick={() => setSelectedPlanId(plan.id)}
              className={`shrink-0 rounded-t-lg px-4 py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${selectedPlan.id === plan.id ? "border-x border-t border-line bg-card text-ink" : "text-ink-soft hover:bg-paper hover:text-ink"}`}
            >
              {t(plan.name)}
            </button>
          ))}
        </div>
        <div className="mx-auto w-full max-w-3xl" role="tabpanel" aria-label={t(selectedPlan.name)}>
          <div className="flex flex-col gap-4">
            {Object.entries(selectedPlan.prices).map(([period, price]) => {
              const isCurrentOption = currentPlanId === selectedPlan.id && account?.planBillingPeriod === period;
              const details = displayMode === "client" ? selectedPlan.features : selectedPlan.adminDetails;
              return (
                <article key={period} className="flex flex-col rounded-2xl border border-line bg-card p-5">
                  <header className="border-b border-line pb-4">
                    <h2 className="text-lg font-semibold text-ink">{t(selectedPlan.name)}</h2>
                    {displayMode === "client" ? (
                      <p className="mt-3 text-sm leading-relaxed text-ink-soft">{t(selectedPlan.audience)}</p>
                    ) : (
                      <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-ink-soft">{t("Limites e permissoes internas")}</p>
                    )}
                    <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 rounded-xl bg-paper px-4 py-3">
                      <h3 className="text-sm font-semibold text-ink">{t(PRICE_LABELS[period])}</h3>
                      <p className="text-base font-bold text-pine">{t(price)}</p>
                    </div>
                  </header>
                  <div className="flex-1 pt-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{t(displayMode === "client" ? "O que inclui" : "Limites administrativos")}</h3>
                    <ul className="mt-3 space-y-3">
                      {details.map((feature) => (
                        <li key={feature} className="flex gap-2 text-sm leading-relaxed text-ink">
                          <span aria-hidden="true" className="mt-0.5 shrink-0 text-pine">&#10003;</span>
                          <span>{t(feature)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {embedded && displayMode === "client" ? (
                    <button
                      type="button"
                      onClick={() => activatePlanForTesting(period)}
                      disabled={!account?.connected || isCurrentOption}
                      className="mt-5 h-10 w-full rounded-full bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isCurrentOption
                        ? t("Opcao atual")
                        : period === "temporary"
                          ? t("Ativar teste gratis")
                          : selectedPlan.id === "essencial"
                            ? t("Ativar Essencial")
                            : t("Contratar para testar")}
                    </button>
                  ) : null}
                </article>
              );
            })}
          </div>
          {embedded && displayMode === "client" ? (
            <div className="mt-3">
              <p className="text-center text-xs text-ink-soft">
                {t(account?.connected
                  ? "A ativacao e apenas para testar a visualizacao e os recursos; nao ha cobranca nesta acao."
                  : "Conecte sua conta para testar um plano.")}
              </p>
              {planNotice ? <p role="status" className="mt-2 text-center text-sm text-pine">{t(planNotice)}</p> : null}
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
