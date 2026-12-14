import { Router } from "express";
import {
  findCommunityByCode,
  getCommunity,
  getLatestPublishedCatalog,
} from "../db/community-store.js";
import { requireCommunityDevice, omitChordsForLyricsViewer } from "../middleware/communityAuth.js";
import { rotateCommunityInvite, joinWithCommunityInvite, recoverDeviceAccess } from "../services/communityInvites.js";
import { getPool } from "../db/pool.js";
import { createCommunitySong } from "../services/communityLimits.js";

export function createCommunityPublicRouter() {
  const router = Router();

  router.post("/access/join", async (req, res, next) => {
    try {
      const access = await joinWithCommunityInvite(req.body || {});
      res.status(201).json(access);
    } catch (error) {
      const status = error.message === "limite_membros" ? 409 : 400;
      res.status(status).json({ error: error.message || "convite_invalido" });
    }
  });

  router.post("/access/recover", async (req, res, next) => {
    try {
      const access = await recoverDeviceAccess(req.body || {});
      res.json(access);
    } catch (error) {
      const status = error.message === "limite_membros" ? 409 : 400;
      res.status(status).json({ error: error.message || "identificacao_invalida" });
    }
  });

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

  router.get("/:communityId/catalog", requireCommunityDevice(), async (req, res, next) => {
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
        access: req.communityAccess,
        songs: published.songs.map((song) => omitChordsForLyricsViewer(song, req.communityAccess)),
      });
    } catch (error) {
      next(error);
    }
  });

  router.get("/:communityId/secure-catalog", requireCommunityDevice(), async (req, res, next) => {
    try {
      const { rows } = await getPool().query(
        `SELECT id, title, lyrics, chords, audio_path, audio_size_bytes, audio_mime_type
           FROM community_songs WHERE community_id=$1 ORDER BY created_at`,
        [req.communityAccess.communityId],
      );
      res.json({ access: req.communityAccess, songs: rows.map((song) => omitChordsForLyricsViewer(song, req.communityAccess)) });
    } catch (error) { next(error); }
  });

  router.post("/:communityId/songs", requireCommunityDevice(["owner", "editor"]), async (req, res, next) => {
    try {
      const title = String(req.body?.title || "").trim();
      if (!title || title.length > 180) { res.status(400).json({ error: "titulo_invalido" }); return; }
      const song = await createCommunitySong({
        communityId: req.communityAccess.communityId,
        title,
        lyrics: String(req.body?.lyrics || ""),
        chords: String(req.body?.chords || ""),
        audioDataUrl: req.body?.audioDataUrl || "",
      });
      res.status(201).json({ song });
    } catch (error) {
      res.status(error.statusCode || (error.message === "limite_musicas" || error.message === "cota_audio_excedida" ? 409 : 400))
        .json({ error: error.message || "nao_foi_possivel_criar_musica" });
    }
  });

  router.post("/:communityId/invites/:mode/rotate", requireCommunityDevice(["owner"]), async (req, res, next) => {
    try {
      const inviteToken = await rotateCommunityInvite(req.communityAccess.communityId, req.params.mode);
      res.json({ inviteToken });
    } catch (error) {
      res.status(400).json({ error: error.message || "convite_invalido" });
    }
  });

  router.get("/:communityId/devices", requireCommunityDevice(["owner"]), async (req, res, next) => {
    try {
      const { rows } = await getPool().query(
        `SELECT d.id, d.device_name, d.last_seen_at, d.created_at, m.nickname, m.role
           FROM community_devices d JOIN community_members m ON m.id=d.member_id
          WHERE m.community_id=$1 AND d.revoked_at IS NULL ORDER BY d.last_seen_at DESC`,
        [req.communityAccess.communityId],
      );
      res.json({ devices: rows });
    } catch (error) { next(error); }
  });

  router.delete("/:communityId/devices/:deviceId", requireCommunityDevice(["owner"]), async (req, res, next) => {
    try {
      const result = await getPool().query(
        `UPDATE community_devices d SET revoked_at=now()
          FROM community_members m WHERE d.member_id=m.id AND m.community_id=$1 AND d.id=$2 AND d.revoked_at IS NULL`,
        [req.communityAccess.communityId, req.params.deviceId],
      );
      if (!result.rowCount) { res.status(404).json({ error: "dispositivo_nao_encontrado" }); return; }
      res.status(204).end();
    } catch (error) { next(error); }
  });

  return router;
}
