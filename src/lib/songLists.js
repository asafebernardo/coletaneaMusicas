import { useCallback, useEffect, useMemo, useState } from "react";
import { ADMIN_UI_VIEW_EVENT, showsAdminUi } from "./adminUiPreview.js";
import { COMMUNITY_EVENT, communityStorageKey } from "./communities.js";

/** Listas manuais: pessoal (usuário) ou comunidade (admin). Metadados ficam em categories.js. */
export const LIST_SCOPE = {
  personal: "personal",
  community: "community",
};

const SCOPE_CONFIG = {
  [LIST_SCOPE.personal]: {
    storageKey: "coletanea-song-themes",
    eventName: "coletanea-song-themes-changed",
    adminOnly: false,
  },
  [LIST_SCOPE.community]: {
    storageKey: "coletanea-standard-themes",
    eventName: "coletanea-standard-themes-changed",
    adminOnly: true,
  },
};

function isValidSongId(id) {
  const numericId = Number(id);
  return Number.isSafeInteger(numericId) && numericId > 0;
}

function createListId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function assertScope(scope) {
  if (!SCOPE_CONFIG[scope]) throw new Error("list_scope_invalid");
}

function requireListWrite(scope) {
  if (SCOPE_CONFIG[scope].adminOnly && !showsAdminUi()) {
    throw new Error("list_admin_required");
  }
}

function parseStoredLists(raw) {
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error("list_storage_invalid");
  return parsed.map((list) => {
    if (
      !list ||
      typeof list.id !== "string" ||
      typeof list.name !== "string" ||
      !Array.isArray(list.songIds)
    ) {
      throw new Error("list_storage_invalid");
    }
    const songIds = list.songIds.map(Number);
    if (!songIds.every(isValidSongId)) throw new Error("list_storage_invalid");
    return {
      id: list.id,
      name: list.name,
      songIds: [...new Set(songIds)],
    };
  });
}

export function readLists(scope) {
  assertScope(scope);
  const { storageKey } = SCOPE_CONFIG[scope];
  try {
    const stored = localStorage.getItem(communityStorageKey(storageKey));
    if (stored == null) return [];
    return parseStoredLists(stored);
  } catch (error) {
    if (error?.message === "list_storage_invalid") throw error;
    throw new Error("list_storage_read");
  }
}

function updateLists(scope, update) {
  assertScope(scope);
  requireListWrite(scope);
  const current = readLists(scope);
  const next = update(current);
  if (next === current) return current;

  const { storageKey, eventName } = SCOPE_CONFIG[scope];
  try {
    localStorage.setItem(communityStorageKey(storageKey), JSON.stringify(next));
  } catch {
    throw new Error("list_storage_write");
  }
  window.dispatchEvent(new Event(eventName));
  return next;
}

function normalizeName(name) {
  const cleanName = String(name ?? "").trim();
  if (!cleanName) throw new Error("list_name_required");
  if (cleanName.length > 80) throw new Error("list_name_too_long");
  return cleanName;
}

export function createList(scope, name) {
  const cleanName = normalizeName(name);
  return updateLists(scope, (lists) => {
    const normalizedName = cleanName.toLocaleLowerCase("pt-BR");
    if (lists.some((list) => list.name.toLocaleLowerCase("pt-BR") === normalizedName)) {
      throw new Error("list_name_duplicate");
    }
    return [...lists, { id: createListId(), name: cleanName, songIds: [] }];
  });
}

export function renameList(scope, listId, name) {
  const cleanName = normalizeName(name);
  return updateLists(scope, (lists) => {
    const list = lists.find((item) => item.id === listId);
    if (!list) throw new Error("list_not_found");
    const normalizedName = cleanName.toLocaleLowerCase("pt-BR");
    if (
      lists.some(
        (item) =>
          item.id !== listId && item.name.toLocaleLowerCase("pt-BR") === normalizedName,
      )
    ) {
      throw new Error("list_name_duplicate");
    }
    if (list.name === cleanName) return lists;
    return lists.map((item) => (item.id === listId ? { ...item, name: cleanName } : item));
  });
}

export function deleteList(scope, listId) {
  return updateLists(scope, (lists) => {
    if (!lists.some((item) => item.id === listId)) throw new Error("list_not_found");
    return lists.filter((item) => item.id !== listId);
  });
}

export function addSongToList(scope, listId, songId) {
  const numericSongId = Number(songId);
  if (!isValidSongId(numericSongId)) throw new Error("list_song_id_invalid");

  return updateLists(scope, (lists) => {
    const list = lists.find((item) => item.id === listId);
    if (!list) throw new Error("list_not_found");
    if (list.songIds.includes(numericSongId)) return lists;
    return lists.map((item) =>
      item.id === listId ? { ...item, songIds: [...item.songIds, numericSongId] } : item,
    );
  });
}

export function removeSongFromList(scope, listId, songId) {
  const numericSongId = Number(songId);
  if (!isValidSongId(numericSongId)) throw new Error("list_song_id_invalid");

  return updateLists(scope, (lists) => {
    const list = lists.find((item) => item.id === listId);
    if (!list) throw new Error("list_not_found");
    if (!list.songIds.includes(numericSongId)) return lists;
    return lists.map((item) =>
      item.id === listId
        ? { ...item, songIds: item.songIds.filter((id) => id !== numericSongId) }
        : item,
    );
  });
}

export function listErrorMessage(scope, error) {
  switch (error?.message) {
    case "list_admin_required":
      return scope === LIST_SCOPE.community
        ? "Apenas o administrador pode criar ou editar listas da comunidade."
        : "Sem permissão para alterar esta lista.";
    case "list_name_required":
      return "Informe o nome da lista.";
    case "list_name_too_long":
      return "O nome da lista deve ter até 80 caracteres.";
    case "list_name_duplicate":
      return "Já existe uma lista com esse nome.";
    case "list_not_found":
      return "Esta lista não foi encontrada.";
    case "list_song_id_invalid":
      return "Não foi possível identificar esta música.";
    case "list_storage_invalid":
    case "list_storage_read":
      return scope === LIST_SCOPE.community
        ? "Não foi possível carregar as listas da comunidade neste dispositivo."
        : "Não foi possível carregar as suas listas neste dispositivo.";
    case "list_storage_write":
      return scope === LIST_SCOPE.community
        ? "Não foi possível salvar as listas da comunidade neste dispositivo."
        : "Não foi possível salvar as suas listas neste dispositivo.";
    default:
      return scope === LIST_SCOPE.community
        ? "Não foi possível atualizar as listas da comunidade."
        : "Não foi possível atualizar as suas listas.";
  }
}

export function useSongLists(scope) {
  assertScope(scope);
  const [lists, setLists] = useState([]);
  const [error, setError] = useState("");
  const [isReady, setIsReady] = useState(false);
  const [adminUiTick, setAdminUiTick] = useState(0);
  const { eventName } = SCOPE_CONFIG[scope];

  useEffect(() => {
    const refresh = () => setAdminUiTick((value) => value + 1);
    window.addEventListener(ADMIN_UI_VIEW_EVENT, refresh);
    return () => window.removeEventListener(ADMIN_UI_VIEW_EVENT, refresh);
  }, []);

  const canManage = useMemo(
    () => (scope === LIST_SCOPE.community ? showsAdminUi() : true),
    [scope, adminUiTick],
  );

  const refresh = useCallback(() => {
    try {
      setLists(readLists(scope));
      setError("");
    } catch (loadError) {
      setLists([]);
      setError(listErrorMessage(scope, loadError));
    } finally {
      setIsReady(true);
    }
  }, [scope]);

  useEffect(() => {
    refresh();
    window.addEventListener(eventName, refresh);
    window.addEventListener(COMMUNITY_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(eventName, refresh);
      window.removeEventListener(COMMUNITY_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [eventName, refresh]);

  const runUpdate = useCallback(
    (update) => {
      try {
        setLists(update());
        setError("");
        return true;
      } catch (updateError) {
        setError(listErrorMessage(scope, updateError));
        return false;
      }
    },
    [scope],
  );

  const createListFn = useCallback(
    (name) => runUpdate(() => createList(scope, name)),
    [runUpdate, scope],
  );
  const renameListFn = useCallback(
    (listId, name) => runUpdate(() => renameList(scope, listId, name)),
    [runUpdate, scope],
  );
  const deleteListFn = useCallback(
    (listId) => runUpdate(() => deleteList(scope, listId)),
    [runUpdate, scope],
  );
  const addSong = useCallback(
    (listId, songId) => runUpdate(() => addSongToList(scope, listId, songId)),
    [runUpdate, scope],
  );
  const removeSong = useCallback(
    (listId, songId) => runUpdate(() => removeSongFromList(scope, listId, songId)),
    [runUpdate, scope],
  );

  return {
    lists,
    themes: lists,
    error,
    isReady,
    canManage,
    scope,
    createList: createListFn,
    createTheme: createListFn,
    renameList: renameListFn,
    renameTheme: renameListFn,
    deleteList: deleteListFn,
    deleteTheme: deleteListFn,
    addSong,
    removeSong,
  };
}