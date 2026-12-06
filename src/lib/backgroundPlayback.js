import { matchPath } from "react-router-dom";

export function shouldPauseOnNavigation(previousPathname, pathname) {
  return Boolean(
    matchPath("/previsualizacao", previousPathname) &&
    !matchPath("/previsualizacao", pathname),
  );
}

export function shouldPauseBackgroundPlayback(pathname, visibilityState) {
  if (visibilityState !== "hidden" || matchPath("/previsualizacao", pathname)) return false;
  const songRoute = matchPath("/musicas/:id", pathname) || matchPath("/musicas/:id/info", pathname);
  return !songRoute || !Number.isInteger(Number(songRoute.params.id));
}
