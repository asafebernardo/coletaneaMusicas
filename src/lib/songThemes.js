import {
  LIST_SCOPE,
  addSongToList,
  createList,
  deleteList,
  listErrorMessage,
  readLists,
  removeSongFromList,
  renameList,
  useSongLists,
} from "./songLists.js";

const SCOPE = LIST_SCOPE.personal;

export const readSongThemes = () => readLists(SCOPE);
export const createSongTheme = (name) => createList(SCOPE, name);
export const renameSongTheme = (id, name) => renameList(SCOPE, id, name);
export const deleteSongTheme = (id) => deleteList(SCOPE, id);
export const addSongToTheme = (id, songId) => addSongToList(SCOPE, id, songId);
export const removeSongFromTheme = (id, songId) => removeSongFromList(SCOPE, id, songId);

export function songThemeErrorMessage(error) {
  return listErrorMessage(SCOPE, error);
}

export function useSongThemes() {
  return useSongLists(SCOPE);
}