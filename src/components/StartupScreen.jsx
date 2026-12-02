import { useEffect, useRef, useState } from "react";
import AppFrame from "@/components/AppFrame.jsx";
import { APP_DESCRIPTION } from "@/data/appDescription.js";
import { useOfflineAudioStatus } from "@/lib/pwa.js";

const STARTUP_DURATION = 2500;

export default function StartupScreen({ onFinish }) {
  const audio = useOfflineAudioStatus();
  const startedAt = useRef(Date.now());
  const downloading = useRef(false);
  const [elapsed, setElapsed] = useState(0);

  if (audio.downloadStarted) downloading.current = true;

  useEffect(() => {
    const interval = window.setInterval(() => {
      setElapsed(Math.min(Date.now() - startedAt.current, STARTUP_DURATION));
    }, 50);
    const timeout = window.setTimeout(() => {
      window.clearInterval(interval);
      setElapsed(STARTUP_DURATION);
    }, Math.max(0, STARTUP_DURATION - (Date.now() - startedAt.current)));
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, []);

  const finished = audio.status === "ready" || audio.status === "error" ||
    audio.status === "unsupported";
  const hasError = downloading.current && audio.status === "error";

  useEffect(() => {
    if (elapsed >= STARTUP_DURATION && !hasError && (!downloading.current || finished)) {
      onFinish();
    }
  }, [elapsed, finished, hasError, onFinish]);

  const timeProgress = elapsed / STARTUP_DURATION;
  const audioProgress = audio.total ? (audio.processed || 0) / audio.total : 0;
  const progress = downloading.current
    ? timeProgress * 0.2 + audioProgress * 0.8
    : finished ? timeProgress : timeProgress * 0.2;

  return (
    <AppFrame>
      <main className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-8 text-center">
        <img
          src={`${import.meta.env.BASE_URL || "/"}logo.jpeg`}
          alt={`Logo ${APP_DESCRIPTION.titulo}`}
          className="h-24 w-24 shrink-0 rounded-2xl border border-line bg-white object-cover shadow-sm landscape-mobile:h-16 landscape-mobile:w-16"
        />
        <h1 className="mt-5 text-xl font-semibold text-ink landscape-mobile:mt-3">
          {APP_DESCRIPTION.titulo}
        </h1>
        <p className="mt-1 text-xs font-medium text-ink-soft">Versão {APP_DESCRIPTION.versao}</p>

        <div className="mt-8 w-full max-w-xs landscape-mobile:mt-4">
          <div
            role="progressbar"
            aria-label="Carregando aplicativo"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            className="h-2 overflow-hidden rounded-full bg-line"
          >
            <div
              className="h-full rounded-full bg-pine transition-[width] duration-150 motion-reduce:transition-none"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <p role="status" className="mt-3 text-sm text-ink-soft">
            {downloading.current && audio.status === "downloading"
              ? `Preparando prévias offline: ${audio.processed || 0} de ${audio.total}.`
              : hasError
                ? "Não foi possível baixar todas as prévias. Verifique a conexão e o espaço disponível."
                : "Carregando aplicativo..."}
          </p>
          {hasError ? (
            <button type="button" onClick={onFinish} className="mt-4 font-medium text-pine underline">
              Continuar para o aplicativo
            </button>
          ) : downloading.current && !finished ? (
            <button type="button" onClick={onFinish} className="mt-4 text-sm font-medium text-pine underline">
              Continuar enquanto baixa
            </button>
          ) : null}
        </div>
      </main>
    </AppFrame>
  );
}
