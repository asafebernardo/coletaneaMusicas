import { useLocation } from "react-router-dom";

/** Navegação de volta ao abrir telas pelo menu ⋮ da lista de músicas. */
export const RETURN_TO_CATALOG = "/catalog";

export function catalogMenuLinkState() {
  return { returnTo: RETURN_TO_CATALOG };
}

export function useMenuBackNavigation() {
  const { state } = useLocation();
  const fromCatalog = state?.returnTo === RETURN_TO_CATALOG;
  return {
    backTo: fromCatalog ? RETURN_TO_CATALOG : "/more",
    backLabel: fromCatalog ? "Voltar para Músicas" : "Voltar para Mais+",
  };
}