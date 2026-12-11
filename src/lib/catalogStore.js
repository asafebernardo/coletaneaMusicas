export function createCatalogStore({ loadCached, loadFresh, normalize, messageForError }) {
  let snapshot = { songs: [], status: "loading", error: "" };
  let revision = 0;
  let currentLoad = null;
  const listeners = new Set();

  function publish(next) {
    snapshot = next;
    listeners.forEach((listener) => listener());
  }

  async function load(version) {
    if (loadCached && snapshot.status !== "ready") {
      try {
        const cached = await loadCached();
        if (cached && revision === version) {
          publish({ songs: normalize(cached), status: "ready", error: "" });
        }
      } catch (error) {
        console.warn("Não foi possível ler o catálogo offline:", error);
      }
    }

    try {
      const songs = await loadFresh();
      if (revision === version) {
        publish({ songs: normalize(songs), status: "ready", error: "" });
      }
    } catch (error) {
      if (revision !== version) return;
      if (snapshot.status === "ready") {
        console.warn("Não foi possível atualizar o catálogo; usando a cópia disponível:", error);
      } else {
        publish({ songs: [], status: "error", error: messageForError(error) });
      }
    }
  }

  function refresh() {
    const version = ++revision;
    const pending = load(version);
    currentLoad = pending;
    pending.finally(() => {
      if (currentLoad === pending) currentLoad = null;
    });
    return pending;
  }

  function ensureLoaded() {
    if (!currentLoad && snapshot.status !== "ready") return refresh();
    return currentLoad;
  }

  function updateSongs(update) {
    revision += 1;
    if (snapshot.status === "ready") {
      publish({ songs: normalize(update(snapshot.songs)), status: "ready", error: "" });
    } else {
      refresh();
    }
  }

  function replaceSongs(songs) {
    revision += 1;
    publish({ songs: normalize(songs), status: "ready", error: "" });
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => snapshot,
    ensureLoaded,
    refresh,
    updateSongs,
    replaceSongs,
  };
}
