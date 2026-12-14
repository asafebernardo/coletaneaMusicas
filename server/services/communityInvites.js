import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { getPool } from "../db/pool.js";

const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const pinDigest = (pin, salt = randomBytes(16).toString("hex")) =>
  `${salt}:${scryptSync(pin, salt, 64).toString("hex")}`;
const pinMatches = (pin, stored) => {
  const [salt, expectedHex] = String(stored || "").split(":");
  if (!salt || !expectedHex) return false;
  const expected = Buffer.from(expectedHex, "hex");
  const actual = scryptSync(pin, salt, expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
};

export async function rotateCommunityInvite(communityId, mode) {
  if (!['lyrics', 'chords'].includes(mode)) throw new Error("tipo_convite_invalido");
  const token = randomBytes(32).toString("base64url");
  const column = mode === "lyrics" ? "invite_token_lyrics_hash" : "invite_token_chords_hash";
  await getPool().query(`UPDATE communities SET ${column} = $1 WHERE id = $2`, [sha256(token), communityId]);
  return token;
}

async function createDevice(client, memberId, deviceName) {
  const rawToken = randomBytes(32).toString("base64url");
  await client.query(
    `INSERT INTO community_devices (member_id, device_token_hash, device_name)
     VALUES ($1,$2,$3)`,
    [memberId, sha256(rawToken), String(deviceName || "Dispositivo").slice(0, 100)],
  );
  return rawToken;
}

export async function joinWithCommunityInvite({ inviteToken, nickname, pin, deviceName }) {
  const cleanNickname = String(nickname || "").trim().slice(0, 40);
  const cleanPin = String(pin || "");
  if (!cleanNickname || !/^\d{4}$/.test(cleanPin)) throw new Error("identificacao_invalida");
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const invite = await client.query(
      `SELECT c.id, c.invite_token_lyrics_hash, c.invite_token_chords_hash,
              p.max_members, s.status, s.ends_at
         FROM communities c
         JOIN LATERAL (SELECT plan_id,status,ends_at FROM subscriptions WHERE community_id=c.id
           AND status IN ('active','trialing') ORDER BY created_at DESC LIMIT 1) s ON TRUE
         JOIN plans p ON p.id=s.plan_id
        WHERE c.invite_token_lyrics_hash=$1 OR c.invite_token_chords_hash=$1
        FOR UPDATE OF c`,
      [sha256(String(inviteToken || ""))],
    );
    const community = invite.rows[0];
    if (!community || (community.ends_at && new Date(community.ends_at) < new Date())) throw new Error("convite_invalido");
    const role = community.invite_token_chords_hash === sha256(String(inviteToken)) ? "chords_viewer" : "lyrics_viewer";
    const slots = await client.query(
      `SELECT count(*)::int AS count FROM community_devices d
       JOIN community_members m ON m.id=d.member_id
       WHERE m.community_id=$1 AND d.revoked_at IS NULL`, [community.id],
    );
    if (community.max_members != null && slots.rows[0].count >= community.max_members) throw new Error("limite_membros");
    const member = await client.query(
      `INSERT INTO community_members (community_id, role, nickname, pin_hash)
       VALUES ($1,$2,$3,$4) RETURNING id`,
      [community.id, role, cleanNickname, pinDigest(cleanPin)],
    );
    const deviceToken = await createDevice(client, member.rows[0].id, deviceName);
    await client.query("COMMIT");
    return { communityId: community.id, role, nickname: cleanNickname, deviceToken };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function recoverDeviceAccess({ communityId, nickname, pin, deviceName }) {
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT id FROM communities WHERE id=$1 FOR UPDATE", [communityId]);
    const found = await client.query(
      `SELECT m.id, m.pin_hash, p.max_members FROM community_members m
       JOIN LATERAL (SELECT plan_id FROM subscriptions WHERE community_id=m.community_id
        AND status IN ('active','trialing') ORDER BY created_at DESC LIMIT 1) s ON TRUE
       JOIN plans p ON p.id=s.plan_id
       WHERE m.community_id=$1 AND lower(m.nickname)=lower($2) AND m.pin_hash IS NOT NULL`,
      [communityId, String(nickname || "").trim()],
    );
    const member = found.rows.find((row) => pinMatches(String(pin || ""), row.pin_hash));
    if (!member) throw new Error("identificacao_invalida");
    const count = await client.query(
      `SELECT count(*)::int AS count FROM community_devices d JOIN community_members m ON m.id=d.member_id
       WHERE m.community_id=$1 AND d.revoked_at IS NULL`, [communityId],
    );
    if (member.max_members != null && count.rows[0].count >= member.max_members) throw new Error("limite_membros");
    const deviceToken = await createDevice(client, member.id, deviceName);
    await client.query("COMMIT");
    return { deviceToken };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
