CREATE TABLE IF NOT EXISTS communities (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  sigla TEXT NOT NULL DEFAULT '',
  descricao TEXT NOT NULL DEFAULT '',
  sobre TEXT NOT NULL DEFAULT '',
  codigo CHAR(6) NOT NULL UNIQUE,
  home_padrao TEXT NOT NULL DEFAULT 'letras',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE communities ADD COLUMN IF NOT EXISTS sigla TEXT NOT NULL DEFAULT '';
ALTER TABLE communities ADD COLUMN IF NOT EXISTS home_padrao TEXT NOT NULL DEFAULT 'letras';

CREATE TABLE IF NOT EXISTS community_drafts (
  community_id TEXT PRIMARY KEY REFERENCES communities(id) ON DELETE CASCADE,
  nota TEXT NOT NULL DEFAULT '',
  inclui_audio BOOLEAN NOT NULL DEFAULT TRUE,
  songs JSONB NOT NULL DEFAULT '[]'::jsonb,
  alteracoes JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS community_versions (
  id SERIAL PRIMARY KEY,
  community_id TEXT NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  version TEXT NOT NULL,
  nota TEXT NOT NULL DEFAULT '',
  inclui_audio BOOLEAN NOT NULL DEFAULT TRUE,
  songs JSONB NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (community_id, version)
);

CREATE INDEX IF NOT EXISTS idx_community_versions_published
  ON community_versions (community_id, published_at DESC);