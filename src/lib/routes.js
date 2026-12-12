export const paths = {
  home: "/",
  start: "/start",
  catalog: "/catalog",
  more: "/more",
  projection: "/projection",
  categories: "/categories",
  share: "/share",
  favorites: "/favorites",
  previews: "/previews",
  versions: "/versions",
  communities: "/communities",
  about: "/about",
  aboutCommunity: "/about/community",
  aboutCantavi: "/about/cantavi",
  settings: "/settings",
  themes: "/themes",
  categoryThemes: "/category-themes",
  standardThemes: "/standard-themes",
  admin: "/admin",
  adminCategories: "/admin/categories",
  adminPreviews: "/admin/previews",
  adminThemes: "/admin/themes",
  adminGeneral: "/settings/geral",
  adminVersioning: "/admin/versioning",
  adminPlans: "/admin/plans",
  adminSettings: "/admin/settings",
  adminChords: "/admin/chords",
  songNew: "/songs/new",
  catalogLyrics: "/catalog/lyrics",
  catalogVoices: "/catalog/voices",
};

export function songPath(id) {
  return `/songs/${id}`;
}

export function songInfoPath(id) {
  return `/songs/${id}/info`;
}

export function songEditPath(id) {
  return `/songs/${id}/edit`;
}

export function catalogPath(mode) {
  return mode === "vozes" || mode === "voices" ? paths.catalogVoices : paths.catalogLyrics;
}
