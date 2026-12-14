import { useEffect, useMemo, useState } from "react";
import { GOOGLE_ACCOUNT_EVENT, readGoogleAccount } from "@/lib/googleAccount.js";
import { useActiveCommunity } from "@/lib/communities.js";

export function normalizeCustomerPlanId(value) {
  const candidate = typeof value === "object" && value
    ? value.id || value.name || value.nome || ""
    : value;
  const normalized = String(candidate || "essential").trim().toLocaleLowerCase("pt-BR");
  if (normalized.includes("estúdio") || normalized.includes("estudio") || normalized === "pro" || normalized === "studio") return "estudio";
  if (normalized.includes("founder") || normalized.includes("lifetime") || normalized.includes("vital")) return "comunidade";
  if (normalized.includes("comunidade") || normalized.includes("community")) return "comunidade";
  if (normalized.includes("teste") || normalized.includes("trial") || normalized.includes("temporário") || normalized.includes("temporario")) return "teste-gratuito";
  return "essencial";
}

export function resolveCustomerPlanId(account, community) {
  const isCommunityMember = Boolean(community?.accessRole);
  if (isCommunityMember && community?.planId) {
    const communityPlan = normalizeCustomerPlanId(community.planId);
    if (communityPlan === "teste-gratuito" && community?.trialEndsAt) {
      const expiration = Date.parse(community.trialEndsAt);
      if (Number.isFinite(expiration) && expiration <= Date.now()) return "essencial";
    }
    return communityPlan;
  }
  const value = account?.planId || account?.planName || account?.plan || account?.plano || account?.subscription?.plan ||
    community?.planId || community?.planName || community?.plan || community?.plano || community?.subscription?.plan;
  const planId = normalizeCustomerPlanId(value);
  if (planId === "teste-gratuito" && account?.trialEndsAt) {
    const expiration = Date.parse(account.trialEndsAt);
    if (Number.isFinite(expiration) && expiration <= Date.now()) return "essencial";
  }
  return planId;
}

export function hasProjectionEntitlement(planId) {
  return planId === "comunidade" || planId === "estudio";
}

export function useCustomerPlan() {
  const community = useActiveCommunity();
  const [account, setAccount] = useState(readGoogleAccount);

  useEffect(() => {
    const sync = () => setAccount(readGoogleAccount());
    window.addEventListener(GOOGLE_ACCOUNT_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(GOOGLE_ACCOUNT_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const planId = useMemo(() => resolveCustomerPlanId(account, community), [account, community]);
  const isCommunityMember = Boolean(community?.accessRole);
  const canViewLyrics = !isCommunityMember || community?.canViewLyrics !== false;
  const canViewChords = !isCommunityMember || Boolean(community?.canViewChords);
  const canUseProjection = hasProjectionEntitlement(planId) &&
    (!isCommunityMember || Boolean(community?.canViewProjection));
  return { planId, canViewLyrics, canViewChords, canUseProjection, isCommunityMember };
}
