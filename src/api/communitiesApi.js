import { getApiPrefix } from "@/lib/apiBase.js";
import { adminAuthHeaders } from "@/lib/adminAuth.js";

export async function apiRequest(path, options = {}) {
  const prefix = getApiPrefix();
  const response = await fetch(`${prefix}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...adminAuthHeaders(),
      ...(options.headers || {}),
    },
    ...options,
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

export function lookupCommunityByCode(code, { signal } = {}) {
  const safe = encodeURIComponent(String(code || "").trim());
  return apiRequest(`/api/communities/lookup?code=${safe}`, { signal });
}

export function fetchPublishedCatalog(communityId, { signal } = {}) {
  return apiRequest(`/api/communities/${encodeURIComponent(communityId)}/catalog`, { signal });
}