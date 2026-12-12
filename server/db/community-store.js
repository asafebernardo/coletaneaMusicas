import { DEFAULT_COMMUNITY_CODE, DEFAULT_COMMUNITY_ID } from "../config.js";
import { getPool } from "./pool.js";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const COMMUNITY_NAME_MAX = 48;
const COMMUNITY_SIGLA_MAX = 8;

function deriveSiglaFromName(nome) {
  const text = String(nome ?? "").replace(/\s+/g, " ").trim();
  if (!text) return "—";
  const parts = text.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, COMMUNITY_SIGLA_MAX).toUpperCase();
  const letters = parts.map((part) => [...part][0] || "").join("");
  return (letters || text).slice(0, COMMUNITY_SIGLA_MAX).toUpperCase();
}

function normalizeSiglaInput(sigla) {
  const text = String(sigla ?? "").replace(/\s+/g, " ").trim();
  if (!text || text.length > COMMUNITY_SIGLA_MAX) return null;
  if (!/^[\p{L}\p{N}][\p{L}\p{N}.\- ]*$/u.test(text)) return null;
  return text.toUpperCase();
}

function mapCommunity(row) {
  if (!row) return null;
  const nome = row.nome;
  const storedSigla = String(row.sigla ?? "").trim();
  const sigla = storedSigla ? normalizeSiglaInput(storedSigla) || deriveSiglaFromName(nome) : deriveSiglaFromName(nome);
  return {
    id: row.id,
    nome,
    sigla,
    descricao: row.descricao,
    sobre: row.sobre,
    codigo: row.codigo,
    homePadrao: row.home_padrao === "cifras" ? "cifras" : "letras",
    criadaEm: row.created_at ? new Date(row.created_at).toISOString() : "",
    origem: "servidor",
  };
}

function nextVersion(versions) {
  const last = versions.at(-1)?.version;
  const parts = String(last ?? "").split(".").map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isInteger(part) || part < 0)) return "1.0.0";
  return `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
}

function projectSongs(songs, includeAudio) {
  const list = Array.isArray(songs) ? songs : [];
  if (includeAudio) return list;
  return list.map((song) => ({ ...song, audioArquivo: "", audioNome: "" }));
}

async function randomCode(client) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    const code = Array.from(bytes, (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join("");
    const exists = await client.query("SELECT 1 FROM communities WHERE codigo = $1", [code]);
    if (!exists.rowCount) return code;
  }
  throw new Error("codigo_indisponivel");
}

export async function listCommunities() {
  const pool = getPool();
  const { rows } = await pool.query("SELECT * FROM communities ORDER BY created_at ASC");
  return rows.map(mapCommunity);
}

export async function getCommunity(id) {
  const pool = getPool();
  const { rows } = await pool.query("SELECT * FROM communities WHERE id = $1", [id]);
  return mapCommunity(rows[0]);
}

export async function findCommunityByCode(code) {
  const normalized = String(code ?? "").trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(normalized)) return null;
  const pool = getPool();
  const { rows } = await pool.query("SELECT * FROM communities WHERE codigo = $1", [normalized]);
  return mapCommunity(rows[0]);
}

export async function createCommunity({ nome, descricao = "", sobre = "", sigla } = {}) {
  const name = String(nome ?? "").replace(/\s+/g, " ").trim();
  const description = String(descricao ?? "").replace(/\s+/g, " ").trim();
  const about = String(sobre ?? "").replace(/\s+/g, " ").trim();
  const acronym = normalizeSiglaInput(sigla);
  if (!name || name.length > COMMUNITY_NAME_MAX) return { error: "nome_invalido" };
  if (!acronym) return { error: "sigla_invalida" };
  if (description.length > 280) return { error: "descricao_invalida" };
  if (about.length > 2000) return { error: "descricao_invalida" };

  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const duplicate = await client.query(
      "SELECT 1 FROM communities WHERE lower(nome) = lower($1)",
      [name],
    );
    if (duplicate.rowCount) {
      await client.query("ROLLBACK");
      return { error: "comunidade_duplicada" };
    }
    const id = `c-${crypto.randomUUID()}`;
    const codigo = await randomCode(client);
    const { rows } = await client.query(
      `INSERT INTO communities (id, nome, sigla, descricao, sobre, codigo)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [id, name, acronym, description, about, codigo],
    );
    await client.query(
      `INSERT INTO community_drafts (community_id, songs, alteracoes)
       VALUES ($1, '[]'::jsonb, '[]'::jsonb)`,
      [id],
    );
    await client.query("COMMIT");
    return { community: mapCommunity(rows[0]) };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function ensureDefaultCommunity(meta = {}) {
  const pool = getPool();
  const existing = await getCommunity(DEFAULT_COMMUNITY_ID);
  if (existing) return existing;
  const { rows } = await pool.query(
    `INSERT INTO communities (id, nome, descricao, sobre, codigo)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (id) DO NOTHING
     RETURNING *`,
    [
      DEFAULT_COMMUNITY_ID,
      meta.nome || "Coletânea de Louvor",
      meta.descricao || "Coletânea principal do aplicativo",
      meta.sobre || "",
      DEFAULT_COMMUNITY_CODE,
    ],
  );
  if (rows[0]) {
    await pool.query(
      `INSERT INTO community_drafts (community_id, songs, alteracoes)
       VALUES ($1, '[]'::jsonb, '[]'::jsonb)
       ON CONFLICT (community_id) DO NOTHING`,
      [DEFAULT_COMMUNITY_ID],
    );
    return mapCommunity(rows[0]);
  }
  return getCommunity(DEFAULT_COMMUNITY_ID);
}

export async function getDraft(communityId) {
  const pool = getPool();
  const { rows } = await pool.query(
    `SELECT community_id, nota, inclui_audio, songs, alteracoes, updated_at
     FROM community_drafts WHERE community_id = $1`,
    [communityId],
  );
  if (!rows[0]) return null;
  const row = rows[0];
  return {
    communityId: row.community_id,
    nota: row.nota || "",
    incluiAudio: row.inclui_audio !== false,
    songs: Array.isArray(row.songs) ? row.songs : [],
    alteracoes: Array.isArray(row.alteracoes) ? row.alteracoes : [],
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : "",
  };
}

export async function saveDraft(communityId, patch = {}) {
  const current = await getDraft(communityId);
  if (!current) return { error: "comunidade_invalida" };
  const songs = patch.songs !== undefined ? patch.songs : current.songs;
  const nota = patch.nota !== undefined ? String(patch.nota) : current.nota;
  const incluiAudio = patch.incluiAudio !== undefined ? Boolean(patch.incluiAudio) : current.incluiAudio;
  const alteracoes = patch.alteracoes !== undefined ? patch.alteracoes : current.alteracoes;
  if (!Array.isArray(songs)) return { error: "catalogo_invalido" };

  const pool = getPool();
  await pool.query(
    `UPDATE community_drafts
     SET nota = $2, inclui_audio = $3, songs = $4::jsonb, alteracoes = $5::jsonb, updated_at = now()
     WHERE community_id = $1`,
    [communityId, nota, incluiAudio, JSON.stringify(songs), JSON.stringify(alteracoes)],
  );
  return { draft: await getDraft(communityId) };
}

export async function listPublishedVersions(communityId) {
  const pool = getPool();
  const { rows } = await pool.query(
    `SELECT id, version, nota, inclui_audio, published_at
     FROM community_versions
     WHERE community_id = $1
     ORDER BY published_at ASC`,
    [communityId],
  );
  return rows.map((row) => ({
    id: row.id,
    versao: row.version,
    nota: row.nota || "",
    incluiAudio: row.inclui_audio !== false,
    publicadaEm: row.published_at ? new Date(row.published_at).toISOString() : "",
  }));
}

export async function getLatestPublishedCatalog(communityId) {
  const pool = getPool();
  const { rows } = await pool.query(
    `SELECT version, nota, inclui_audio, songs, published_at
     FROM community_versions
     WHERE community_id = $1
     ORDER BY published_at DESC
     LIMIT 1`,
    [communityId],
  );
  if (!rows[0]) return null;
  const row = rows[0];
  return {
    version: row.version,
    nota: row.nota || "",
    incluiAudio: row.inclui_audio !== false,
    songs: Array.isArray(row.songs) ? row.songs : [],
    publishedAt: row.published_at ? new Date(row.published_at).toISOString() : "",
  };
}

export async function publishCommunityVersion(communityId, { nota = "", incluiAudio } = {}) {
  const draft = await getDraft(communityId);
  if (!draft) return { error: "comunidade_invalida" };
  const includeAudio = incluiAudio !== undefined ? Boolean(incluiAudio) : draft.incluiAudio;
  const versions = await listPublishedVersions(communityId);
  const version = versions.length ? nextVersion(versions.map((item) => ({ version: item.versao }))) : "1.0.0";
  const songs = projectSongs(draft.songs, includeAudio);

  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `INSERT INTO community_versions (community_id, version, nota, inclui_audio, songs)
       VALUES ($1, $2, $3, $4, $5::jsonb)`,
      [communityId, version, String(nota || draft.nota || ""), includeAudio, JSON.stringify(songs)],
    );
    await client.query(
      `UPDATE community_drafts
       SET inclui_audio = $2, alteracoes = '[]'::jsonb, updated_at = now()
       WHERE community_id = $1`,
      [communityId, includeAudio],
    );
    await client.query("COMMIT");
    return {
      version,
      nota: String(nota || draft.nota || ""),
      incluiAudio: includeAudio,
      publishedAt: new Date().toISOString(),
      songCount: songs.length,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function getDraftSongs(communityId = DEFAULT_COMMUNITY_ID) {
  const draft = await getDraft(communityId);
  return draft?.songs ?? [];
}

export async function replaceDraftSongs(communityId, songs) {
  return saveDraft(communityId, { songs });
}