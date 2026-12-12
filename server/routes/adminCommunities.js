import { Router } from "express";
import { requireAdmin } from "../middleware/adminAuth.js";
import {
  createCommunity,
  getDraft,
  listCommunities,
  listPublishedVersions,
  publishCommunityVersion,
  saveDraft,
} from "../db/community-store.js";

export function createAdminCommunityRouter() {
  const router = Router();
  router.use(requireAdmin);

  router.get("/communities", async (_req, res, next) => {
    try {
      res.json({ communities: await listCommunities() });
    } catch (error) {
      next(error);
    }
  });

  router.post("/communities", async (req, res, next) => {
    try {
      const result = await createCommunity(req.body);
      if (result.error) {
        const status = result.error === "comunidade_duplicada" ? 409 : 400;
        res.status(status).json({ error: result.error });
        return;
      }
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  });

  router.get("/communities/:communityId/draft", async (req, res, next) => {
    try {
      const draft = await getDraft(req.params.communityId);
      if (!draft) {
        res.status(404).json({ error: "comunidade_invalida" });
        return;
      }
      const versoes = await listPublishedVersions(req.params.communityId);
      res.json({ draft, versoes });
    } catch (error) {
      next(error);
    }
  });

  router.put("/communities/:communityId/draft", async (req, res, next) => {
    try {
      const result = await saveDraft(req.params.communityId, req.body);
      if (result.error) {
        res.status(400).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  router.post("/communities/:communityId/publish", async (req, res, next) => {
    try {
      const result = await publishCommunityVersion(req.params.communityId, req.body);
      if (result.error) {
        res.status(400).json({ error: result.error });
        return;
      }
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  });

  return router;
}