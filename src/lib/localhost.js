/**
 * Recursos internos, como o projetor de músicas, ficam visíveis
 * apenas quando o app roda em localhost (desenvolvimento).
 */
export function isLocalhost() {
  if (typeof window === "undefined") return false;
  const hostname = window.location.hostname;
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1" || hostname === "[::1]";
}
