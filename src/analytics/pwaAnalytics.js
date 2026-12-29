let initialized = false;
let scriptLoading = false;
let measurementId = "";
let gtmEnabled = false;
let appInstalledTracked = false;
let promptOutcomeTracked = false;
const trackedPageViews = new Set();
const promptEvents = new WeakSet();

function normalizeMeasurementId(value) {
  const id = String(value || "").trim();
  return /^G-[A-Z0-9]+$/i.test(id) && id.toUpperCase() !== "G-XXXXXXXXXX"
    ? id.toUpperCase()
    : "";
}

function getMeasurementId() {
  const envId = normalizeMeasurementId(import.meta.env.VITE_GA_ID);
  if (envId) return envId;

  const metaId = document.querySelector('meta[name="ga-measurement-id"]')?.content;
  return normalizeMeasurementId(metaId);
}

function isDebugEnabled() {
  if (import.meta.env.DEV) return true;
  return new URLSearchParams(window.location.search).get("ga_debug") === "1";
}

function ensureGtag() {
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }

  if (!scriptLoading && !document.querySelector('script[data-ga4-script="true"]')) {
    scriptLoading = true;
    const script = document.createElement("script");
    script.async = true;
    script.dataset.ga4Script = "true";
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.onload = () => {
      scriptLoading = false;
    };
    script.onerror = () => {
      scriptLoading = false;
    };
    document.head.appendChild(script);
  }
}

export function trackEvent(name, params = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: name,
    ...params,
  });

  if (!gtmEnabled && measurementId && typeof window.gtag === "function") {
    window.gtag("event", name, params);
  }
}

export function trackPageView(pagePath) {
  const key = pagePath || `${window.location.pathname}${window.location.search}`;
  if (trackedPageViews.has(key)) return;
  trackedPageViews.add(key);

  const params = {
    page_title: document.title,
    page_location: window.location.href,
    page_path: key,
  };
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: "page_view",
    ...params,
  });

  if (!gtmEnabled && measurementId && typeof window.gtag === "function") {
    window.gtag("event", "page_view", params);
  }
}

function getInstalledDisplayMode() {
  if (typeof window.navigator?.standalone === "boolean" && window.navigator.standalone) {
    return "ios_standalone";
  }
  if (window.matchMedia?.("(display-mode: fullscreen)")?.matches) return "fullscreen";
  if (window.matchMedia?.("(display-mode: minimal-ui)")?.matches) return "minimal-ui";
  if (window.matchMedia?.("(display-mode: standalone)")?.matches) return "standalone";
  return "browser";
}

function trackInstalledOpen() {
  const displayMode = getInstalledDisplayMode();
  if (displayMode === "browser") return;

  let isFirstStandalone = false;
  try {
    isFirstStandalone =
      window.localStorage.getItem("pwa_first_standalone_tracked") !== "1";
  } catch {
    isFirstStandalone = true;
  }

  trackEvent("pwa_opened_installed", {
    display_mode: displayMode,
    first_standalone: isFirstStandalone,
  });

  try {
    window.localStorage.setItem("pwa_first_standalone_tracked", "1");
  } catch {
    // Storage may be unavailable in private or restricted contexts.
  }
}

function trackInstallPromptOutcome(event) {
  if (promptOutcomeTracked || promptEvents.has(event)) return;
  promptEvents.add(event);
  Promise.resolve(event.userChoice)
    .then((choice) => {
      if (choice?.outcome === "accepted") {
        promptOutcomeTracked = true;
        trackEvent("pwa_install_prompt_accepted", {
          platform: choice.platform || "unknown",
        });
      }
    })
    .catch(() => {});
}

export function initPwaAnalytics() {
  if (typeof window === "undefined" || initialized) return;
  initialized = true;

  window.dataLayer = window.dataLayer || [];
  gtmEnabled =
    Boolean(document.querySelector('script[src*="googletagmanager.com/gtm.js"]')) ||
    Boolean(document.querySelector('iframe[src*="googletagmanager.com/ns.html"]'));
  measurementId = getMeasurementId();

  if (!gtmEnabled && measurementId) {
    ensureGtag();
    window.gtag("js", new Date());
    window.gtag("config", measurementId, {
      send_page_view: false,
      debug_mode: isDebugEnabled(),
    });
  }

  trackInstalledOpen();
  window.addEventListener("appinstalled", () => {
    if (appInstalledTracked) return;
    appInstalledTracked = true;
    trackEvent("pwa_installed", {
      display_mode: getInstalledDisplayMode(),
    });
  });
  window.addEventListener("beforeinstallprompt", (event) => {
    trackInstallPromptOutcome(event);
  });
}
