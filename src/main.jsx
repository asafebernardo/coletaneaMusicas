import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { MusicPlayerProvider } from "@/lib/musicPlayer.jsx";
import { initPwa, registerOfflineSupport } from "@/lib/pwa.js";
import { initSongCatalog } from "@/api/songs.js";
import { initSongThemes } from "@/lib/songThemes.js";
import { initTheme } from "@/lib/theme.js";
import { initMenuSize } from "@/lib/menuSize.js";
import { initPwaAnalytics } from "@/analytics/pwaAnalytics.js";
import "./index.css";

initTheme();
initMenuSize();
initPwa();
initSongCatalog();
initSongThemes();
initPwaAnalytics();

const rawBase = import.meta.env.BASE_URL || "/";
const normalizedBase = rawBase === "./" || rawBase === "." ? "/" : rawBase;
const basename = normalizedBase === "/" ? undefined : normalizedBase.replace(/\/$/, "");

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter basename={basename}>
      <MusicPlayerProvider>
        <App />
      </MusicPlayerProvider>
    </BrowserRouter>
  </React.StrictMode>,
);

window.addEventListener("load", () => {
  const swUrl = `${normalizedBase.replace(/\/$/, "")}/sw.js`;
  registerOfflineSupport(swUrl);
});
