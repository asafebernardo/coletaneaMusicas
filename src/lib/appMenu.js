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
    id: "comunidades",
    label: "Comunidades",
    description: "Conectadas, minhas comunidades e configurações",
    readerDescription: "Código, QR Code e trocar de comunidade",
    to: "/communities",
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
    itemIds: ["favoritos", "categorias-temas"],
  },
  {
    id: "comunidade",
    title: "Comunidade",
    itemIds: ["comunidades"],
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
