import { fold, groupSongs, splitLabels, withNumbers } from "./songs.js";

export const CATEGORY_TYPES = [
  { id: "autor", label: "Autores" },
  { id: "compositor", label: "Compositores" },
  { id: "album", label: "Álbuns" },
  { id: "ano", label: "Ano de lançamento" },
];

export function categoryGroups(songs, field) {
  if (field === "album") {
    const groups = new Map();
    for (const song of withNumbers(songs)) {
      for (const label of new Map(splitLabels(song.album).map((value) => [fold(value), value])).values()) {
        const compositor = String(song.compositor ?? "").trim();
        const key = JSON.stringify([fold(label), fold(compositor)]);
        if (!groups.has(key)) groups.set(key, { key, label, compositor, songs: [] });
        groups.get(key).songs.push(song);
      }
    }
    return [...groups.values()].sort((a, b) =>
      a.label.localeCompare(b.label, "pt-BR", { sensitivity: "base", numeric: true }) ||
      a.compositor.localeCompare(b.compositor, "pt-BR", { sensitivity: "base" }));
  }
  return groupSongs(songs, (song) => {
    const labels = splitLabels(song[field]);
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
  const albuns = [...registered.albuns];
  for (const song of songs) {
    for (const name of splitLabels(song.album)) {
      const compositor = String(song.compositor ?? "").trim();
      if (!albuns.some((album) => fold(album.nome) === fold(name) && fold(album.compositor) === fold(compositor))) {
        albuns.push({ nome: name, compositor });
      }
    }
  }
  return {
    autores: uniqueNames([...registered.autores, ...fromSongs("autor")]),
    compositores: uniqueNames([...registered.compositores, ...fromSongs("compositor")]),
    anos: uniqueNames([...registered.anos, ...fromSongs("ano")]),
    albuns: albuns.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR", { sensitivity: "base", numeric: true })),
  };
}
