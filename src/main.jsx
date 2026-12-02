import React, { useCallback, useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, useNavigate } from "react-router-dom";
import App from "./App.jsx";
import NotificationPrompt from "@/components/NotificationPrompt.jsx";
import StartupScreen from "@/components/StartupScreen.jsx";
import { initPwa, registerOfflineSupport } from "@/lib/pwa.js";
import { initSongCatalog } from "@/api/songs.js";
import { initTheme } from "@/lib/theme.js";
import "./index.css";

initTheme();
initPwa();
initSongCatalog();

const rawBase = import.meta.env.BASE_URL || "/";
const basename = rawBase === "/" ? undefined : rawBase.replace(/\/$/, "");

function AppStartup() {
  const [starting, setStarting] = useState(true);
  const navigate = useNavigate();
  const finishStartup = useCallback(() => setStarting(false), []);

  useEffect(() => {
    const open = (path) => {
      if (typeof path === "string" && /^\/(?!\/)/.test(path)) navigate(path);
    };
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("abrir");
    if (requested) {
      open(requested);
    }
    const onMessage = (event) => {
      if (event.data?.type === "OPEN_PATH") open(event.data.path);
    };
    navigator.serviceWorker?.addEventListener("message", onMessage);
    return () => navigator.serviceWorker?.removeEventListener("message", onMessage);
  }, [navigate]);

  return starting ? (
    <StartupScreen onFinish={finishStartup} />
  ) : (
    <>
      <App />
      <NotificationPrompt />
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter basename={basename}>
      <AppStartup />
    </BrowserRouter>
  </React.StrictMode>,
);

window.addEventListener("load", () => {
  const swUrl = `${rawBase.replace(/\/$/, "")}/sw.js`;
  registerOfflineSupport(swUrl);
});
