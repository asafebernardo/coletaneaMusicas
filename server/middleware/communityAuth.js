import { createHash } from "node:crypto";
import { getPool } from "../db/pool.js";

const hashToken = (token) => createHash("sha256").update(String(token)).digest("hex");

export function requireSuperAdmin(req, res, next) {
  if (req.user?.platformRole !== "super_admin") {
    res.status(req.user ? 403 : 401).json({ error: req.user ? "sem_permissao" : "nao_autorizado" });
    return;
  }
  next();
}

// Expects the upstream account-auth middleware to populate req.user for registered accounts.
export function requireAccount(req, res, next) {
  if (!req.user?.id) {
    res.status(401).json({ error: "nao_autorizado" });
    return;
  }
  next();
}

export function requireCommunityDevice(allowedRoles = []) {
  return async (req, res, next) => {
    const token = String(req.headers["x-device-token"] || "").trim();
    const communityId = String(req.params.communityId || req.body?.communityId || "").trim();
    if (!token || !communityId) {
      res.status(401).json({ error: "dispositivo_nao_autorizado" });
      return;
    }
    try {
      const { rows } = await getPool().query(
        `SELECT m.id AS member_id, m.community_id, m.role, m.nickname, d.id AS device_id,
                s.plan_id, COALESCE((p.features->>'full_projection')::boolean,
                  (p.features->>'projection')::boolean, false) AS can_view_projection
           FROM community_devices d
           JOIN community_members m ON m.id = d.member_id
           LEFT JOIN LATERAL (
             SELECT plan_id FROM subscriptions WHERE community_id=m.community_id
               AND status IN ('active','trialing') AND (ends_at IS NULL OR ends_at > now())
             ORDER BY created_at DESC LIMIT 1
           ) s ON TRUE
           LEFT JOIN plans p ON p.id=s.plan_id
          WHERE d.device_token_hash = $1 AND d.revoked_at IS NULL
            AND m.community_id = $2`,
        [hashToken(token), communityId],
      );
      const member = rows[0];
      if (!member || (allowedRoles.length && !allowedRoles.includes(member.role))) {
        res.status(member ? 403 : 401).json({ error: member ? "sem_permissao" : "dispositivo_nao_autorizado" });
        return;
      }
      await getPool().query("UPDATE community_devices SET last_seen_at = now() WHERE id = $1", [member.device_id]);
      req.communityAccess = {
        communityId: member.community_id,
        memberId: member.member_id,
        role: member.role,
        nickname: member.nickname,
        canViewChords: member.role !== "lyrics_viewer",
        canViewLyrics: true,
        planId: member.plan_id || "essential",
        canViewProjection: Boolean(member.can_view_projection),
      };
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function omitChordsForLyricsViewer(song, access) {
  if (access?.role !== "lyrics_viewer" || !song) return song;
  return Object.fromEntries(
    Object.entries(song).filter(([key]) => !/^(chords?|cifras?)/i.test(key)),
  );
}
