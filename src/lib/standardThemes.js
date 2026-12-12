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

const SCOPE = LIST_SCOPE.community;

export const readStandardThemes = () => readLists(SCOPE);
export const createStandardTheme = (name) => createList(SCOPE, name);
export const renameStandardTheme = (id, name) => renameList(SCOPE, id, name);
export const deleteStandardTheme = (id) => deleteList(SCOPE, id);
export const addSongToStandardTheme = (id, songId) => addSongToList(SCOPE, id, songId);
export const removeSongFromStandardTheme = (id, songId) => removeSongFromList(SCOPE, id, songId);

export function standardThemeErrorMessage(error) {
  return listErrorMessage(SCOPE, error);
}

export function useStandardThemes() {
  return useSongLists(SCOPE);
}