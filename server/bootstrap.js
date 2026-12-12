import { isDatabaseEnabled } from "./config.js";
import { ensureDefaultCommunity, getDraft, getLatestPublishedCatalog, replaceDraftSongs } from "./db/community-store.js";
import { migrate } from "./db/migrate.js";
import { seedFromFiles } from "./db/seed.js";
import { syncFileCatalogToDraft } from "./storage/index.js";
import { listSongs as listFileSongs } from "./songs-store.js";

export async function bootstrapServer() {
  if (!isDatabaseEnabled()) return { storage: "files" };

  await migrate();
  await ensureDefaultCommunity();

  const published = await getLatestPublishedCatalog("padrao");
  const draft = await getDraft("padrao");
  const draftCount = Array.isArray(draft?.songs) ? draft.songs.length : 0;

  if (!published) {
    await seedFromFiles();
    return { storage: "postgres", seeded: true };
  }

  if (!draftCount) {
    const fileSongs = await listFileSongs();
    if (fileSongs.length) {
      await replaceDraftSongs("padrao", fileSongs);
    } else if (published.songs.length) {
      await replaceDraftSongs("padrao", published.songs);
    }
  } else {
    await syncFileCatalogToDraft();
  }

  return { storage: "postgres", seeded: false };
}