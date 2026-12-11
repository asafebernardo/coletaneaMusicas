export const MORE_MENU = [
  {
    id: "playlists",
    label: "Playlists",
    description: "Ouça as músicas e suas melodias.",
    to: "/previews",
  },
  {
    id: "comunidades",
    label: "Comunidades",
    description: "Código, QR Code, criar e trocar",
    to: "/communities",
  },
  {
    id: "favoritos",
    label: "Favoritos",
    description: "Músicas que você marcou como favoritas",
    to: "/favorites",
  },
  {
    id: "categorias-temas",
    label: "Categorias",
    description: "Temas personalizados e temas padrão",
    to: "/category-themes",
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
];

export function moreMenuItems({ showVersions, showProjection = false, showAll = false }) {
  if (showAll) return MORE_MENU;
  return MORE_MENU.filter(
    (option) =>
      (option.id !== "versoes" || showVersions) &&
      (option.id !== "projecao" || showProjection),
  );
}
