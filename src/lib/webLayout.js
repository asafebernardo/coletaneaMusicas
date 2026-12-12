import { createContext, createElement, useContext, useSyncExternalStore } from "react";

/** Largura em que a coletânea deixa o cartão de celular e vira o site. */
export const WEB_LAYOUT_QUERY = "(min-width: 960px) and (min-height: 541px)";

function subscribe(listener) {
  const media = window.matchMedia(WEB_LAYOUT_QUERY);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

function snapshot() {
  return window.matchMedia(WEB_LAYOUT_QUERY).matches;
}

export function useIsWebLayout() {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}

/** Site largo, fora da prévia de celular. */
export function useWebApp() {
  return useIsWebLayout() && !useMobileChrome();
}

/** Louvor e a música aberta ficam na mesa de leitura. O restante abre no painel. */
export function isSongDeskPath(pathname) {
  return pathname === "/catalog" || pathname.startsWith("/catalog/") || /^\/songs\/\d+$/.test(pathname);
}

/** A prévia desenha o app como no celular, mesmo com a janela larga. */
export const MobileChromeContext = createContext(false);

export function useMobileChrome() {
  return useContext(MobileChromeContext);
}

const PhonePreviewContext = createContext({ openPreview() {} });

export function PhonePreviewProvider({ children, openPreview }) {
  return createElement(PhonePreviewContext.Provider, { value: { openPreview } }, children);
}

export function usePhonePreview() {
  return useContext(PhonePreviewContext);
}
