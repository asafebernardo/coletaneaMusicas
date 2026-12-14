import { getPool } from "../db/pool.js";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { appConfig } from "../config.js";

export const AUDIO_FORMATS = new Set([".mp3", ".m4a", ".ogg"]);

/** Call inside a transaction before moving/writing the file or inserting a song. */
export async function lockAndValidateCommunityUpload(client, communityId, { audioBytes = 0, createsSong = false } = {}) {
  await client.query("SELECT id FROM communities WHERE id = $1 FOR UPDATE", [communityId]);
  const { rows } = await client.query(
    `SELECT p.*, s.status, s.ends_at,
            (SELECT count(*)::int FROM community_songs cs WHERE cs.community_id = c.id) AS song_count,
            (SELECT count(*)::int FROM community_songs cs WHERE cs.community_id = c.id AND cs.audio_size_bytes > 0) AS audio_preview_count,
            (SELECT COALESCE(sum(cs.audio_size_bytes), 0)::bigint FROM community_songs cs WHERE cs.community_id = c.id) AS audio_used
       FROM communities c
       JOIN LATERAL (
         SELECT plan_id, status, ends_at FROM subscriptions
          WHERE community_id = c.id AND status IN ('active','trialing')
          ORDER BY created_at DESC LIMIT 1
       ) s ON TRUE
       JOIN plans p ON p.id = s.plan_id
      WHERE c.id = $1`,
    [communityId],
  );
  const entitlement = rows[0];
  if (!entitlement || (entitlement.ends_at && new Date(entitlement.ends_at) < new Date())) {
    throw Object.assign(new Error("plano_inativo"), { statusCode: 403 });
  }
  const bytes = Number(audioBytes);
  if (!Number.isSafeInteger(bytes) || bytes < 0) {
    throw Object.assign(new Error("audio_invalido"), { statusCode: 400 });
  }
  if (createsSong && entitlement.max_songs != null && Number(entitlement.song_count) >= entitlement.max_songs) {
    throw Object.assign(new Error("limite_musicas"), { statusCode: 409 });
  }
  if (bytes) {
    if (bytes > Number(entitlement.max_audio_file_bytes)) {
      throw Object.assign(new Error("arquivo_audio_acima_limite"), { statusCode: 413 });
    }
    if (Number(entitlement.audio_used) + bytes > Number(entitlement.audio_quota_bytes)) {
      throw Object.assign(new Error("cota_audio_excedida"), { statusCode: 409 });
    }
    const previewLimit = entitlement.max_audio_previews_per_community == null
      ? (entitlement.features?.audio_previews_follow_song_limit ? entitlement.max_songs : null)
      : Number(entitlement.max_audio_previews_per_community);
    if (previewLimit != null && Number(entitlement.audio_preview_count) >= previewLimit) {
      throw Object.assign(new Error("limite_previas_audio"), { statusCode: 409 });
    }
  }
  return entitlement;
}

function decodeAudio(dataUrl) {
  if (!dataUrl) return { buffer: null, extension: null, mime: null };
  const match = String(dataUrl).match(/^data:(audio\/(?:mpeg|mp3|mp4|x-m4a|ogg));base64,([A-Za-z0-9+/=\r\n]+)$/i);
  if (!match) throw Object.assign(new Error("formato_audio_invalido"), { statusCode: 400 });
  const mime = match[1].toLowerCase();
  const extension = mime === "audio/ogg" ? ".ogg" : ["audio/mp4", "audio/x-m4a"].includes(mime) ? ".m4a" : ".mp3";
  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length || buffer.length > 10 * 1024 * 1024) {
    throw Object.assign(new Error("arquivo_audio_acima_limite"), { statusCode: 413 });
  }
  const validSignature = extension === ".ogg"
    ? buffer.subarray(0, 4).toString("ascii") === "OggS"
    : extension === ".m4a"
      ? buffer.length > 8 && buffer.subarray(4, 8).toString("ascii") === "ftyp"
      : buffer.subarray(0, 3).toString("ascii") === "ID3" || (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0);
  if (!validSignature) throw Object.assign(new Error("formato_audio_invalido"), { statusCode: 400 });
  return { buffer, extension, mime };
}

/** Writes the binary to filesystem storage and metadata atomically with plan validation. */
export async function createCommunitySong({ communityId, title, lyrics = "", chords = "", audioDataUrl = "" }) {
  const audio = decodeAudio(audioDataUrl);
  const pool = getPool();
  const client = await pool.connect();
  let absoluteAudioPath = "";
  try {
    await client.query("BEGIN");
    await lockAndValidateCommunityUpload(client, communityId, { audioBytes: audio.buffer?.length || 0, createsSong: true });
    const songId = randomUUID();
    let relativeAudioPath = null;
    if (audio.buffer) {
      const communityFolder = createHash("sha256").update(String(communityId)).digest("hex").slice(0, 20);
      const relativeFolder = path.join("uploads", `community_${communityFolder}`);
      const filename = `song_${songId}${audio.extension}`;
      relativeAudioPath = path.join(relativeFolder, filename).replaceAll("\\", "/");
      absoluteAudioPath = path.join(appConfig().dataDir, relativeFolder, filename);
      await mkdir(path.dirname(absoluteAudioPath), { recursive: true });
      await writeFile(absoluteAudioPath, audio.buffer, { flag: "wx" });
    }
    const { rows } = await client.query(
      `INSERT INTO community_songs (id, community_id, title, lyrics, chords, audio_path, audio_size_bytes, audio_mime_type)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id, community_id, title, lyrics, chords, audio_path, audio_size_bytes, audio_mime_type`,
      [songId, communityId, String(title).trim(), lyrics, chords, relativeAudioPath, audio.buffer?.length || 0, audio.mime],
    );
    await client.query("COMMIT");
    return rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    if (absoluteAudioPath) await unlink(absoluteAudioPath).catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

export async function getCommunityPlan(communityId) {
  const { rows } = await getPool().query(
    `SELECT p.*, s.status, s.ends_at
       FROM subscriptions s JOIN plans p ON p.id = s.plan_id
      WHERE s.community_id = $1 AND s.status IN ('active','trialing')
      ORDER BY s.created_at DESC LIMIT 1`,
    [communityId],
  );
  return rows[0] || null;
}
