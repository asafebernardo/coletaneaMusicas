export const ADMIN_MENU = {
  id: "admin",
  label: "Admin",
  description: "Ferramentas temporárias de administração",
  to: "/admin",
};

export const MORE_MENU = [
  {
    id: "informacoes",
    label: "Informações",
    description: "Sobre a coletânea e o aplicativo",
    to: "/sobre",
  },
  {
    id: "favoritos",
    label: "Favoritos",
    description: "Músicas que você marcou como favoritas",
    to: "/favoritos",
  },
  {
    id: "categorias-temas",
    label: "Categorias",
    description: "Temas personalizados e temas padrão",
    to: "/categorias-temas",
  },
  {
    id: "configuracoes",
    label: "Configurações",
    description: "Aparência, cores e acessibilidade",
    to: "/configuracoes",
  },
  {
    id: "projecao",
    label: "Projeção",
    description: "Escolha uma música e apresente na tela",
    to: "/projecao",
  },
  {
    id: "versoes",
    label: "Versões",
    description: "Histórico de atualizações do aplicativo",
    to: "/versoes",
  },
];

export function moreMenuItems({ canManage, showVersions, showProjection = false, showAll = false }) {
  const available = showAll
    ? MORE_MENU
    : MORE_MENU.filter(
        (option) =>
          (option.id !== "versoes" || showVersions) &&
          (option.id !== "projecao" || showProjection),
      );
  return canManage ? [...available, ADMIN_MENU] : available;
}
