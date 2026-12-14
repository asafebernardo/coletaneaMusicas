export const MORE_MENU = [
  {
    id: "favoritos",
    label: "Favoritos",
    description: "Músicas que você marcou como favoritas",
    to: "/favorites",
  },
  {
    id: "categorias-temas",
    label: "Categorias",
    description: "Dados da música, minhas listas e listas da comunidade",
    to: "/category-themes",
  },
  {
    id: "playlists",
    label: "Playlists",
    description: "Ouça as músicas e suas melodias",
    to: "/previews",
  },
  {
    id: "chat-ia",
    label: "Chat IA",
    description: "Converse com o assistente musical do Cantavi",
    to: "/chat-ia",
  },
  {
    id: "fd-prototype",
    label: "Protótipo FD",
    description: "Acesso ao protótipo FD em homologação",
    to: "/fd-prototype",
    homologationOnly: true,
  },
  {
    id: "planos-admin",
    label: "Planos",
    description: "Visualizar os planos como cliente ou conferir seus limites administrativos",
    to: "/admin/plans",
    adminOnly: true,
  },
  {
    id: "sobre-comunidade",
    label: "Sobre a comunidade",
    description: "Informações e notas da comunidade aberta",
    to: "/about/community",
    hiddenFromMenu: true,
  },
  {
    id: "projecao",
    label: "Projeção",
    description: "Escolha uma música e apresente na tela",
    to: "/projection",
  },
  {
    id: "versoes",
    label: "Versões",
    description: "Adições ao app e à comunidade",
    to: "/versions",
  },
  {
    id: "configuracoes",
    label: "Configurações",
    description: "Geral, temas e acessibilidade",
    to: "/settings",
  },
];

export const MORE_MENU_SECTIONS = [
  {
    id: "repertorio",
    title: "Repertório",
    itemIds: ["favoritos", "categorias-temas", "playlists"],
  },
  {
    id: "ferramentas",
    title: "Ferramentas",
    itemIds: ["chat-ia", "fd-prototype"],
  },
  {
    id: "administracao",
    title: "Administração",
    itemIds: ["planos-admin"],
    adminOnly: true,
  },
  {
    id: "apresentacao",
    title: "Apresentação",
    itemIds: ["projecao"],
  },
  {
    id: "app",
    title: "Aplicativo",
    itemIds: ["versoes", "configuracoes"],
  },
];

export function moreMenuDescription(option, { readOnlyCommunity = false } = {}) {
  if (readOnlyCommunity && option.readerDescription) return option.readerDescription;
  return option.description;
}

export function isHomologationEnvironment() {
  const env = import.meta.env || {};
  const configuredEnvironment = String(
    env.VITE_APP_ENV || env.VITE_ENVIRONMENT || env.MODE || "",
  ).trim().toLowerCase();
  if (["homolog", "homologacao", "homologation", "staging", "stage", "uat"].includes(configuredEnvironment)) {
    return true;
  }
  const hostname = String(globalThis.location?.hostname || "").toLowerCase();
  if (["localhost", "127.0.0.1", "::1"].includes(hostname)) return true;
  return /(^|[.-])(homolog|homologacao|homologation|staging|stage|uat)([.-]|$)/.test(hostname);
}

export function moreMenuItems({
  showVersions,
  showProjection = false,
  showAll = false,
  showAdmin = false,
} = {}) {
  const base = showAll
    ? MORE_MENU
    : MORE_MENU.filter(
        (option) =>
          (option.id !== "versoes" || showVersions) &&
          (option.id !== "projecao" || showProjection),
      );
  return base.filter(
    (option) =>
      !option.hiddenFromMenu &&
      (!option.homologationOnly || isHomologationEnvironment()) &&
      (!option.adminOnly || showAdmin),
  );
}

export function groupedMoreMenuItems(options = {}) {
  const items = moreMenuItems(options);
  const byId = Object.fromEntries(items.map((item) => [item.id, item]));
  const { showAdmin = false } = options;

  return MORE_MENU_SECTIONS.filter((section) => !section.adminOnly || showAdmin)
    .map((section) => ({
      id: section.id,
      title: section.title,
      items: section.itemIds.map((id) => byId[id]).filter(Boolean),
    }))
    .filter((section) => section.items.length > 0);
}
