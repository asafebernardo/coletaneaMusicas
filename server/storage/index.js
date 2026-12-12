import { DEFAULT_COMMUNITY_ID, isDatabaseEnabled } from "../config.js";
import { getDraftSongs, replaceDraftSongs } from "../db/community-store.js";
import * as fileStore from "../songs-store.js";

export async function syncFileCatalogToDraft(communityId = DEFAULT_COMMUNITY_ID) {
  if (!isDatabaseEnabled()) return;
  const songs = await fileStore.listSongs();
  await replaceDraftSongs(communityId, songs);
}

export async function listSongs() {
  if (isDatabaseEnabled()) return getDraftSongs(DEFAULT_COMMUNITY_ID);
  return fileStore.listSongs();
}

export async function getSong(id) {
  if (isDatabaseEnabled()) {
    const songs = await getDraftSongs(DEFAULT_COMMUNITY_ID);
    return songs.find((song) => Number(song.id) === Number(id)) || null;
  }
  return fileStore.getSong(id);
}

export async function createSong(body) {
  const result = await fileStore.createSong(body);
  if (!result.error && isDatabaseEnabled()) await syncFileCatalogToDraft();
  return result;
}

export async function updateSong(id, body) {
  const result = await fileStore.updateSong(id, body);
  if (!result.error && isDatabaseEnabled()) await syncFileCatalogToDraft();
  return result;
}

export async function deleteSong(id) {
  const result = await fileStore.deleteSong(id);
  if (!result.error && isDatabaseEnabled()) await syncFileCatalogToDraft();
  return result;
}

export {
  createCategory,
  listCategories,
  listProjectionImages,
  saveProjectionImage,
  streamAudioFile,
  streamCoverFile,
  streamProjectionImage,
} from "../songs-store.js";