import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import ServicePlaybackLock from "@/components/ServicePlaybackLock.jsx";
import { MusicPlayerProvider } from "@/lib/musicPlayer.jsx";
import { initPwa, registerOfflineSupport } from "@/lib/pwa.js";
import { initSongCatalog } from "@/api/songs.js";
import { removeLegacyDevTestCommunity } from "@/lib/communities.js";
import { initI18n } from "@/lib/i18n.js";
import { initTheme } from "@/lib/theme.js";
import { initMenuSize } from "@/lib/menuSize.js";
import { initAccessibilityPrefs } from "@/lib/accessibilityPrefs.js";
import { initVersionsPreference } from "@/lib/versionsPreference.js";
import { initSongMetaDisplayPreference } from "@/lib/songMetaDisplayPreference.js";
import "./index.css";

initI18n();
initTheme();
initMenuSize();
initVersionsPreference();
initSongMetaDisplayPreference();
initAccessibilityPrefs();
initPwa();
initSongCatalog();
removeLegacyDevTestCommunity();
const rawBase = import.meta.env.BASE_URL || "/";
const normalizedBase = rawBase === "./" || rawBase === "." ? "/" : rawBase;
const basename = normalizedBase === "/" ? undefined : normalizedBase.replace(/\/$/, "");

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter basename={basename}>
      <MusicPlayerProvider>
        <ServicePlaybackLock />
        <App />
      </MusicPlayerProvider>
    </BrowserRouter>
  </React.StrictMode>,
);

window.addEventListener("load", () => {
  const swUrl = `${normalizedBase.replace(/\/$/, "")}/sw.js`;
  registerOfflineSupport(swUrl);
});
