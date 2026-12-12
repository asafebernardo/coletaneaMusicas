import { Router } from "express";
import {
  findCommunityByCode,
  getCommunity,
  getLatestPublishedCatalog,
} from "../db/community-store.js";

export function createCommunityPublicRouter() {
  const router = Router();

  router.get("/lookup", async (req, res, next) => {
    try {
      const raw = String(req.query.code ?? "").trim();
      const code = raw.includes(":") ? raw.split(":").pop() : raw;
      const community = await findCommunityByCode(code);
      if (!community) {
        res.status(404).json({ error: "comunidade_nao_encontrada" });
        return;
      }
      res.json({ community });
    } catch (error) {
      next(error);
    }
  });

  router.get("/:communityId/catalog", async (req, res, next) => {
    try {
      const community = await getCommunity(req.params.communityId);
      if (!community) {
        res.status(404).json({ error: "comunidade_nao_encontrada" });
        return;
      }
      const published = await getLatestPublishedCatalog(community.id);
      if (!published) {
        res.status(404).json({ error: "versao_nao_publicada" });
        return;
      }
      res.json({
        community,
        version: published.version,
        nota: published.nota,
        incluiAudio: published.incluiAudio,
        publishedAt: published.publishedAt,
        songs: published.songs,
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}