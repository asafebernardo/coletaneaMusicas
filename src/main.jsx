import React, { useCallback, useState } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import StartupScreen from "@/components/StartupScreen.jsx";
import { MusicPlayerProvider } from "@/lib/musicPlayer.jsx";
import { initPwa, isStandaloneMode, registerOfflineSupport } from "@/lib/pwa.js";
import { initSongCatalog } from "@/api/songs.js";
import { initTheme } from "@/lib/theme.js";
import { initMenuSize } from "@/lib/menuSize.js";
import "./index.css";

initTheme();
initMenuSize();
initPwa();
initSongCatalog();

const rawBase = import.meta.env.BASE_URL || "/";
const normalizedBase = rawBase === "./" || rawBase === "." ? "/" : rawBase;
const basename = normalizedBase === "/" ? undefined : normalizedBase.replace(/\/$/, "");

function AppStartup() {
  const [starting, setStarting] = useState(isStandaloneMode);
  const finishStartup = useCallback(() => setStarting(false), []);

  return starting ? <StartupScreen onFinish={finishStartup} /> : <App />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter basename={basename}>
      <MusicPlayerProvider>
        <AppStartup />
      </MusicPlayerProvider>
    </BrowserRouter>
  </React.StrictMode>,
);

window.addEventListener("load", () => {
  const swUrl = `${normalizedBase.replace(/\/$/, "")}/sw.js`;
  registerOfflineSupport(swUrl);
});
