import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import CommunityQrScannerDialog from "@/components/CommunityQrScannerDialog.jsx";
import { APP_DESCRIPTION } from "@/data/appDescription.js";
import { findCommunityByCode, getActiveCommunity, parseCommunityCode } from "@/lib/communities.js";
import { applyCommunityHomePadrao, pathForHomeEntry } from "@/lib/experimentalHome.js";
import { signInWithGoogle } from "@/lib/googleAccount.js";
import { LANGUAGE_OPTIONS, useI18n } from "@/lib/i18n.js";
import { completeOnboarding } from "@/lib/onboarding.js";
import { useCommunitySwitcher } from "@/lib/useCommunitySwitcher.js";

export default function OnboardingPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [step, setStep] = useState(() => (inviteCode() ? "community" : "welcome"));
  const [googleError, setGoogleError] = useState("");
  const [googleBusy, setGoogleBusy] = useState(false);

  const finishPessoal = useCallback(() => {
    completeOnboarding("pessoal");
    navigate("/", { replace: true });
  }, [navigate]);

  const finishComunidade = useCallback((community) => {
    const entry = applyCommunityHomePadrao(community || getActiveCommunity(), localStorage);
    completeOnboarding("comunidade");
    navigate(pathForHomeEntry(entry), { replace: true });
  }, [navigate]);

  const connectGoogle = async () => {
    setGoogleError("");
    setGoogleBusy(true);
    try {
      await signInWithGoogle();
      finishPessoal();
    } catch (error) {
      if (error?.message === "google_cancelado") setGoogleError(t("A conexão com o Google foi cancelada."));
      else setGoogleError(t("Não foi possível conectar a conta Google."));
    } finally {
      setGoogleBusy(false);
    }
  };

  return (
    <main className="flex h-full min-h-0 flex-col overflow-y-auto px-4 py-6">
      <div className="my-auto w-full">
        {step === "welcome" ? <WelcomeStep t={t} onNext={() => setStep("path")} /> : null}
        {step === "path" ? (
          <PathStep
            t={t}
            onBack={() => setStep("welcome")}
            onPessoal={() => setStep("google")}
            onComunidade={() => setStep("community")}
          />
        ) : null}
        {step === "google" ? (
          <GoogleStep
            t={t}
            busy={googleBusy}
            error={googleError}
            onBack={() => setStep("path")}
            onConnect={() => void connectGoogle()}
          />
        ) : null}
        {step === "community" ? (
          <CommunityStep t={t} onBack={() => setStep("path")} onConnected={finishComunidade} />
        ) : null}
      </div>
    </main>
  );
}

function inviteCode() {
  try {
    return parseCommunityCode(new URLSearchParams(window.location.search).get("comunidade") || "");
  } catch {
    return "";
  }
}

function WelcomeStep({ t, onNext }) {
  return (
    <div className="mx-auto max-w-sm text-center">
      <img
        src={`${import.meta.env.BASE_URL || "/"}logo.jpeg`}
        alt="Logo Cantavi"
        className="mx-auto h-20 w-20 rounded-2xl border border-line bg-white object-cover shadow-sm"
      />
      <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-pine">{t("Boas-vindas")}</p>
      <h1 className="mt-2 text-xl font-semibold text-ink">{t("Bem-vindo ao Cantavi")}</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        {t("Letras, cifras e áudio para bandas e músicos.")}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">{t(APP_DESCRIPTION.introducao)}</p>
      <button
        type="button"
        onClick={onNext}
        className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
      >
        {t("Continuar")}
      </button>
      <div className="mt-4 flex justify-center">
        <OnboardingLanguage />
      </div>
    </div>
  );
}

function PathStep({ t, onBack, onPessoal, onComunidade }) {
  return (
    <div className="mx-auto max-w-sm">
      <p className="text-center text-xs font-semibold uppercase tracking-wide text-pine">{t("Começar")}</p>
      <h1 className="mt-2 text-center text-xl font-semibold text-ink">{t("Como você quer usar o Cantavi?")}</h1>
      <p className="mt-2 text-center text-sm leading-relaxed text-ink-soft">
        {t("Escolha o caminho pessoal, com conta, ou entre só em uma comunidade.")}
      </p>
      <div className="mt-5 grid gap-3">
        <button
          type="button"
          onClick={onPessoal}
          className="rounded-2xl border border-line bg-paper p-4 text-left hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
        >
          <span className="block text-sm font-semibold text-ink">{t("Pessoal")}</span>
          <span className="mt-1 block text-xs leading-relaxed text-ink-soft">
            {t("Entre com o Google para usar todas as funções do plano gratuito. Depois você cai na Início.")}
          </span>
        </button>
        <button
          type="button"
          onClick={onComunidade}
          className="rounded-2xl border border-line bg-paper p-4 text-left hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
        >
          <span className="block text-sm font-semibold text-ink">{t("Comunidade")}</span>
          <span className="mt-1 block text-xs leading-relaxed text-ink-soft">
            {t("Sem criar conta. Use o código ou o QR Code e abra a tela definida pela comunidade.")}
          </span>
        </button>
      </div>
      <button
        type="button"
        onClick={onBack}
        className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full border border-line bg-card px-4 text-sm font-semibold text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
      >
        {t("Voltar")}
      </button>
    </div>
  );
}

function GoogleStep({ t, busy, error, onBack, onConnect }) {
  return (
    <div className="mx-auto max-w-sm text-center">
      <p className="text-xs font-semibold uppercase tracking-wide text-pine">{t("Pessoal")}</p>
      <h1 className="mt-2 text-xl font-semibold text-ink">{t("Conecte sua conta Google")}</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        {t("No caminho pessoal, a conta Google libera as funções do plano gratuito.")}
      </p>
      <button
        type="button"
        onClick={onConnect}
        disabled={busy}
        className="mt-6 inline-flex h-12 w-full items-center justify-center gap-3 rounded-full border border-line bg-white px-4 text-sm font-semibold text-neutral-800 shadow-sm hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
      >
        <GoogleMark />
        {busy ? t("Conectando…") : t("Continuar com o Google")}
      </button>
      {error ? <p role="alert" className="mt-3 text-sm text-danger">{error}</p> : null}
      <button
        type="button"
        onClick={onBack}
        disabled={busy}
        className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full border border-line bg-card px-4 text-sm font-semibold text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
      >
        {t("Voltar")}
      </button>
    </div>
  );
}

function CommunityStep({ t, onBack, onConnected }) {
  const {
    active,
    query,
    setQuery,
    searchError,
    searchMessage,
    downloadError,
    download,
    scanning,
    setScanning,
    cameraError,
    setCameraError,
    startQrScan,
    videoRef,
    cancelDownload,
    onSearch,
  } = useCommunitySwitcher();
  const startedId = useRef(active.id);
  const onConnectedRef = useRef(onConnected);
  onConnectedRef.current = onConnected;

  useEffect(() => {
    const code = inviteCode();
    if (code && !query) setQuery(code);
  }, [query, setQuery]);

  useEffect(() => {
    if (!download && active.id !== startedId.current) onConnectedRef.current(active);
  }, [active, download]);

  const submit = (event) => {
    event.preventDefault();
    const codigo = parseCommunityCode(query);
    const found = findCommunityByCode(codigo);
    if (found && found.id === active.id) {
      onConnected(found);
      return;
    }
    onSearch(event);
  };

  const busy = Boolean(download) || scanning;

  return (
    <div className="mx-auto max-w-sm">
      <p className="text-center text-xs font-semibold uppercase tracking-wide text-pine">{t("Comunidade")}</p>
      <h1 className="mt-2 text-center text-xl font-semibold text-ink">{t("Conecte-se a uma comunidade")}</h1>
      <p className="mt-2 text-center text-sm leading-relaxed text-ink-soft">
        {t("Use o código ou o QR Code. Sem conta Google.")}
      </p>

      {download ? (
        <div className="mt-5" aria-live="polite">
          <p className="truncate text-sm font-semibold text-ink">{t("Abrindo {name}", { name: download.nome })}</p>
          <p className="mt-0.5 text-xs text-ink-soft">{t(download.label)}</p>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-paper"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={download.progress}
            aria-label={t(download.label)}
          >
            <div className="h-full rounded-full bg-pine transition-[width] duration-200 ease-out" style={{ width: `${download.progress}%` }} />
          </div>
          <button
            type="button"
            onClick={cancelDownload}
            className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-full border border-line px-4 text-sm font-semibold text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
          >
            {t("Cancelar")}
          </button>
        </div>
      ) : (
        <>
          <form onSubmit={submit} className="mt-5 flex items-center gap-2">
            <label htmlFor="onboarding-codigo" className="sr-only">{t("Código da comunidade")}</label>
            <input
              id="onboarding-codigo"
              className="h-12 min-w-0 flex-1 rounded-full border border-line bg-paper px-4 font-mono text-sm uppercase tracking-[0.14em] text-ink placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
              value={query}
              onChange={(event) => setQuery(event.target.value.toUpperCase())}
              placeholder={t("Código da comunidade")}
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              maxLength={40}
              disabled={busy}
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
            >
              {t("Buscar")}
            </button>
          </form>
          <button
            type="button"
            onClick={() => void startQrScan()}
            disabled={busy}
            className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-line bg-card px-4 text-sm font-semibold text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
          >
            <QrCodeIcon />
            {t("Ler QR Code")}
          </button>
        </>
      )}

      {cameraError ? (
        <p role="alert" className="mt-3 rounded-xl border border-danger/35 bg-danger-soft px-3 py-2 text-center text-sm font-semibold text-danger">
          {t(cameraError)}
        </p>
      ) : null}
      {searchError ? <p role="alert" className="mt-3 text-sm text-danger">{t(searchError)}</p> : null}
      {searchMessage ? <p role="status" className="mt-3 text-sm text-ink">{t(searchMessage)}</p> : null}
      {downloadError ? <p role="alert" className="mt-3 text-sm text-danger">{t(downloadError)}</p> : null}

      {download ? null : (
        <button
          type="button"
          onClick={onBack}
          className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full border border-line bg-card px-4 text-sm font-semibold text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
        >
          {t("Voltar")}
        </button>
      )}

      <CommunityQrScannerDialog
        open={scanning}
        videoRef={videoRef}
        onClose={() => {
          setScanning(false);
          setCameraError("");
        }}
      />
    </div>
  );
}

function OnboardingLanguage() {
  const { t, preference, setLanguagePreference } = useI18n();
  const current = LANGUAGE_OPTIONS.find((item) => item.value === preference) ?? LANGUAGE_OPTIONS[0];
  return (
    <button
      type="button"
      onClick={() => {
        const index = LANGUAGE_OPTIONS.findIndex((item) => item.value === preference);
        const next = LANGUAGE_OPTIONS[(Math.max(index, 0) + 1) % LANGUAGE_OPTIONS.length];
        setLanguagePreference(next.value);
      }}
      aria-label={t("Idioma")}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-card px-3 text-xs font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
    >
      <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 shrink-0 text-ink-soft" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3a14 14 0 0 1 0 18" />
        <path d="M12 3a14 14 0 0 0 0 18" />
      </svg>
      {current.labelKey ? t(current.labelKey) : current.label}
    </button>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.56c2.08-1.92 3.28-4.74 3.28-8.1Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A10.96 10.96 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.09A6.59 6.59 0 0 1 5.5 12c0-.73.13-1.43.34-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z" />
    </svg>
  );
}

function QrCodeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.2" />
      <rect x="14" y="3" width="7" height="7" rx="1.2" />
      <rect x="3" y="14" width="7" height="7" rx="1.2" />
      <path d="M14 14h2.5v2.5H14zM18.5 14H21M14 18.5V21M18.5 18.5H21V21h-2.5" />
    </svg>
  );
}
