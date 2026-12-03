import { matchPath } from "react-router-dom";

export function shouldPauseBackgroundPlayback(pathname, visibilityState) {
  if (visibilityState !== "hidden" || matchPath("/previsualizacao", pathname)) return false;
  const songRoute = matchPath("/musicas/:id", pathname);
  return !songRoute || !Number.isInteger(Number(songRoute.params.id));
}
