import { matchPath } from "react-router-dom";

export function shouldPauseOnNavigation(previousPathname, pathname) {
  return Boolean(
    matchPath("/previews", previousPathname) &&
    !matchPath("/previews", pathname),
  );
}

export function shouldPauseBackgroundPlayback(pathname, visibilityState) {
  if (visibilityState !== "hidden" || matchPath("/previews", pathname)) return false;
  const songRoute = matchPath("/songs/:id", pathname) || matchPath("/songs/:id/info", pathname);
  return !songRoute || !Number.isInteger(Number(songRoute.params.id));
}
