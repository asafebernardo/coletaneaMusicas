export const ADMIN_MENU = {
  id: "admin",
  label: "Admin",
  description: "Ferramentas temporárias de administração",
  to: "/admin",
};

export const MORE_MENU = [
  {
    id: "categorias",
    label: "Categorias",
    description: "Músicas por autor, álbum e ano",
    to: "/categorias",
    beta: true,
  },
  {
    id: "configuracoes",
    label: "Configurações",
    description: "Tema e cores do aplicativo",
    to: "/configuracoes",
    beta: false,
  },
  {
    id: "favoritos",
    label: "Favoritos",
    description: "Músicas que você marcou como favoritas",
    to: "/favoritos",
    beta: false,
  },
  {
    id: "informacoes",
    label: "Informações",
    description: "Sobre a coletânea e o aplicativo",
    to: "/sobre",
    beta: false,
  },
  {
    id: "temas",
    label: "Temas",
    description: "Organize músicas em listas próprias",
    to: "/temas",
    beta: true,
  },
  {
    id: "versoes",
    label: "Versões",
    description: "Histórico de atualizações do aplicativo",
    to: "/versoes",
    beta: false,
  },
];

export function moreMenuItems({ canManage, showBeta, features, showVersions }) {
  const available = MORE_MENU.filter(
    (option) =>
      (option.id !== "versoes" || showVersions) &&
      (!option.beta || (showBeta && features[option.id])),
  );
  return canManage ? [ADMIN_MENU, ...available] : available;
}
