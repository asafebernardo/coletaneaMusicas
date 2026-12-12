/**
 * Prefixo HTTP da API Cantavi.
 * VITE_API_URL aponta para outro host em produção; vazio usa o mesmo origin (proxy /api).
 */
function viteEnv() {
  return import.meta.env ?? {};
}

export function getApiPrefix() {
  const env = viteEnv();
  const explicit = String(env.VITE_API_URL || "").trim();
  if (explicit) return explicit.replace(/\/$/, "");
  return (env.BASE_URL || "/").replace(/\/$/, "");
}

/** Catálogo vem do servidor (Postgres), não do songs.json embarcado. */
export function isDynamicCatalogEnabled() {
  const env = viteEnv();
  if (env.VITE_DYNAMIC_CATALOG === "true") return true;
  if (env.VITE_DYNAMIC_CATALOG === "false") return false;
  return Boolean(String(env.VITE_API_URL || "").trim());
}

export function shouldEmbedStaticCatalog() {
  return viteEnv().VITE_EMBED_CATALOG !== "false";
}