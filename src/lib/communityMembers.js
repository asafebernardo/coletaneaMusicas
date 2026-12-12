const PREFIX = "coletanea-community-members:";

export function communityMembersKey(id) {
  return `${PREFIX}${id}`;
}

function storageOf(storage) {
  if (storage) return storage;
  if (typeof localStorage === "undefined") throw new Error("comunidade_indisponivel");
  return localStorage;
}

function ownerFromCommunity(community) {
  return {
    id: "owner",
    nome: "Você",
    papel: "criador",
    desde: community?.criadaEm || new Date().toISOString(),
  };
}

function normalizeMembers(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((member) => member && typeof member.id === "string" && member.id && member.nome);
}

function readStoredMembers(id, storage) {
  if (!id) return [];
  try {
    return normalizeMembers(JSON.parse(storageOf(storage).getItem(communityMembersKey(id)) || "null"));
  } catch {
    return [];
  }
}

function writeStoredMembers(id, members, storage) {
  if (!id) return;
  storageOf(storage).setItem(communityMembersKey(id), JSON.stringify(members));
}

export function readCommunityMembers(community, storage) {
  const stored = readStoredMembers(community?.id, storage);
  if (stored.length) return stored;
  return ensureCommunityOwner(community, storage);
}

export function ensureCommunityOwner(community, storage) {
  if (!community?.id) return [];
  const stored = readStoredMembers(community.id, storage);
  if (stored.length) return stored;
  const members = [ownerFromCommunity(community)];
  writeStoredMembers(community.id, members, storage);
  return members;
}
