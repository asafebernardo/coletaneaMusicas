import { getApiPrefix } from "@/lib/apiBase.js";
import { adminAuthHeaders } from "@/lib/adminAuth.js";
import { rememberCommunityAccess } from "@/lib/communities.js";

export async function apiRequest(path, options = {}) {
  const prefix = getApiPrefix();
  const response = await fetch(`${prefix}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...adminAuthHeaders(),
      ...(readDeviceToken() ? { "X-Device-Token": readDeviceToken() } : {}),
      ...(options.headers || {}),
    },
  });

  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json().catch(() => ({}))
    : {};

  if (!response.ok) {
    const error = new Error(data.error || "erro_interno");
    error.status = response.status;
    throw error;
  }
  return data;
}

export const COMMUNITY_DEVICE_TOKEN_KEY = "cantavi.communityDeviceToken.v1";

function readDeviceToken() {
  try { return localStorage.getItem(COMMUNITY_DEVICE_TOKEN_KEY) || ""; } catch { return ""; }
}

function storeDeviceToken(token) {
  if (token) localStorage.setItem(COMMUNITY_DEVICE_TOKEN_KEY, token);
}

export async function joinCommunityWithInvite({ inviteToken, nickname, pin, deviceName }) {
  const access = await apiRequest("/api/communities/access/join", {
    method: "POST",
    body: JSON.stringify({ inviteToken, nickname, pin, deviceName }),
  });
  storeDeviceToken(access.deviceToken);
  return access;
}

export async function recoverCommunityDevice({ communityId, nickname, pin, deviceName }) {
  const access = await apiRequest("/api/communities/access/recover", {
    method: "POST",
    body: JSON.stringify({ communityId, nickname, pin, deviceName }),
  });
  storeDeviceToken(access.deviceToken);
  return access;
}

export function lookupCommunityByCode(code, { signal } = {}) {
  const safe = encodeURIComponent(String(code || "").trim());
  return apiRequest(`/api/communities/lookup?code=${safe}`, { signal });
}

export function fetchPublishedCatalog(communityId, { signal } = {}) {
  return apiRequest(`/api/communities/${encodeURIComponent(communityId)}/catalog`, { signal })
    .then((payload) => {
      if (payload.access) rememberCommunityAccess(communityId, payload.access);
      return payload;
    });
}

export function createCommunitySong(communityId, song) {
  return apiRequest(`/api/communities/${encodeURIComponent(communityId)}/songs`, {
    method: "POST",
    body: JSON.stringify(song),
  });
}
