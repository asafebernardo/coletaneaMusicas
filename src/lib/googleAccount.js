export const GOOGLE_ACCOUNT_KEY = "coletanea-google-account";
export const GOOGLE_ACCOUNT_EVENT = "coletanea-google-account-change";

export function googleClientId() {
  return String(import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();
}

export function readGoogleAccount(storage = globalThis.localStorage) {
  try {
    const parsed = JSON.parse(storage.getItem(GOOGLE_ACCOUNT_KEY) || "null");
    if (!parsed?.connected) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeGoogleAccount(account, storage = globalThis.localStorage) {
  storage.setItem(GOOGLE_ACCOUNT_KEY, JSON.stringify(account));
  if (typeof window !== "undefined") window.dispatchEvent(new Event(GOOGLE_ACCOUNT_EVENT));
  return account;
}

function decodeJwtPayload(token) {
  try {
    const part = String(token || "").split(".")[1];
    if (!part) return {};
    const padded = part.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(padded));
  } catch {
    return {};
  }
}

function loadGoogleIdentity() {
  if (typeof window === "undefined") return Promise.reject(new Error("google_indisponivel"));
  if (window.google?.accounts?.id) return Promise.resolve(window.google);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector("script[data-google-gsi]");
    if (existing) {
      existing.addEventListener("load", () => resolve(window.google), { once: true });
      existing.addEventListener("error", () => reject(new Error("google_indisponivel")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.dataset.googleGsi = "true";
    script.onload = () => resolve(window.google);
    script.onerror = () => reject(new Error("google_indisponivel"));
    document.head.appendChild(script);
  });
}

function saveCredential(credential) {
  const payload = decodeJwtPayload(credential);
  return writeGoogleAccount({
    connected: true,
    provider: "google",
    email: String(payload.email || ""),
    name: String(payload.name || payload.given_name || ""),
    picture: String(payload.picture || ""),
    connectedAt: new Date().toISOString(),
  });
}

/** Sem Client ID o fluxo ainda conclui no aparelho, para o onboarding funcionar até o Google ser configurado. */
export async function signInWithGoogle() {
  const clientId = googleClientId();
  if (!clientId) {
    return writeGoogleAccount({
      connected: true,
      provider: "google",
      email: "",
      name: "",
      connectedAt: new Date().toISOString(),
    });
  }
  const google = await loadGoogleIdentity();
  if (!google?.accounts?.id) throw new Error("google_indisponivel");
  return new Promise((resolve, reject) => {
    google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => {
        try {
          resolve(saveCredential(response.credential));
        } catch (error) {
          reject(error);
        }
      },
    });
    google.accounts.id.prompt((notification) => {
      if (notification?.isNotDisplayed?.() || notification?.isSkippedMoment?.() || notification?.isDismissedMoment?.()) {
        reject(new Error("google_cancelado"));
      }
    });
  });
}
