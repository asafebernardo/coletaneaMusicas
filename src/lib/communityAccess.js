import { useMemo } from "react";
import { hasAdminToken } from "./adminAuth.js";
import { isDynamicCatalogEnabled } from "./apiBase.js";
import { getActiveCommunity, isBuiltInCommunity, useActiveCommunity } from "./communities.js";
import { canManageSongs } from "./songs.js";

/** Coletânea embutida / padrão do app (gestão em dev ou com token de ADM). */
export function isCatalogCommunity(community) {
  const c = community ?? getActiveCommunity();
  return isBuiltInCommunity(c) || c?.origem === "catalogo";
}

/**
 * Pode editar o catálogo e ver menus de gestão da comunidade ativa.
 * Comunidades baixadas ou locais: somente leitura para membros (sem token de ADM).
 */
export function canAdministerCommunity(community) {
  const c = community ?? getActiveCommunity();
  if (isCatalogCommunity(c)) return canManageSongs();
  if (c?.origem === "local") return true;
  if (isDynamicCatalogEnabled()) return hasAdminToken();
  return false;
}

export function isReadOnlyCommunityAccess(community) {
  return !canAdministerCommunity(community);
}

export function useCanAdministerCommunity() {
  const community = useActiveCommunity();
  return useMemo(() => canAdministerCommunity(community), [community]);
}