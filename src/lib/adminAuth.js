const STORAGE_KEY = "cantavi-admin-token";

export function getAdminToken() {
  if (typeof sessionStorage === "undefined") return "";
  return String(sessionStorage.getItem(STORAGE_KEY) || "").trim();
}

export function setAdminToken(token) {
  if (typeof sessionStorage === "undefined") return;
  const value = String(token || "").trim();
  if (!value) sessionStorage.removeItem(STORAGE_KEY);
  else sessionStorage.setItem(STORAGE_KEY, value);
}

export function hasAdminToken() {
  return Boolean(getAdminToken());
}

export function adminAuthHeaders() {
  const token = getAdminToken();
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}