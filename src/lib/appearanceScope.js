import { useMemo } from "react";
import { isCatalogCommunity } from "./communityAccess.js";
import { getActiveCommunity, useActiveCommunity } from "./communities.js";

/** Coletânea principal / catálogo do usuário — aparência pessoal (seguir sistema, tons, densidade, projeção). */
export function isPersonalRepertoireAppearanceScope(community = getActiveCommunity()) {
  return isCatalogCommunity(community);
}

export function usePersonalRepertoireAppearanceScope() {
  const community = useActiveCommunity();
  return useMemo(() => isPersonalRepertoireAppearanceScope(community), [community]);
}