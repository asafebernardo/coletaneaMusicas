import { appConfig } from "../config.js";

export function requireAdmin(req, res, next) {
  const { adminToken } = appConfig();
  if (!adminToken) {
    res.status(503).json({ error: "admin_indisponivel" });
    return;
  }
  const header = String(req.headers.authorization || "");
  const bearer = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!bearer || bearer !== adminToken) {
    res.status(401).json({ error: "nao_autorizado" });
    return;
  }
  next();
}