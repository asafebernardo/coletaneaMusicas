import { fold, getSongAuthor, groupSongs, splitLabels } from "./songs.js";

/** Categorias derivadas dos metadados técnicos da música (somente leitura). */
export const CATEGORY_TYPES = [
  { id: "autor", label: "Autores" },
  { id: "album", label: "Álbuns" },
  { id: "ano", label: "Ano de lançamento" },
];

export function categoryGroups(songs, field) {
  return groupSongs(songs, (song) => {
    const value = field === "autor" ? getSongAuthor(song) : song[field];
    const labels = splitLabels(value);
    return [...new Map(labels.map((label) => [fold(label), label])).values()];
  }).map((group) => ({ ...group, key: fold(group.label) }));
}

function uniqueNames(values) {
  const names = new Map();
  for (const value of values) {
    const name = String(value ?? "").replace(/\s+/g, " ").trim();
    if (name && !names.has(fold(name))) names.set(fold(name), name);
  }
  return [...names.values()].sort((a, b) => a.localeCompare(b, "pt-BR", { sensitivity: "base", numeric: true }));
}

export function categoryOptions(songs, registered) {
  const fromSongs = (field) => songs.flatMap((song) => splitLabels(song[field]));
  const registeredAuthors = [...(registered.autores ?? []), ...(registered.compositores ?? [])];
  const registeredAlbums = (registered.albuns ?? []).map((album) =>
    typeof album === "string" ? album : album?.nome);
  return {
    autores: uniqueNames([
      ...registeredAuthors,
      ...songs.flatMap((song) => splitLabels(getSongAuthor(song))),
    ]),
    anos: uniqueNames([...(registered.anos ?? []), ...fromSongs("ano")]),
    albuns: uniqueNames([...registeredAlbums, ...fromSongs("album")]),
  };
}
