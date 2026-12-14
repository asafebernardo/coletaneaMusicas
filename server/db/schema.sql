CREATE EXTENSION IF NOT EXISTS pgcrypto;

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

-- Multi-tenant identity, entitlements and device access. Binary audio stays in file storage.
CREATE TABLE IF NOT EXISTS plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  monthly_price_cents INTEGER NOT NULL DEFAULT 0 CHECK (monthly_price_cents >= 0),
  max_songs INTEGER,
  audio_quota_bytes BIGINT NOT NULL DEFAULT 0 CHECK (audio_quota_bytes >= 0),
  max_audio_file_bytes BIGINT NOT NULL DEFAULT 0 CHECK (max_audio_file_bytes >= 0),
  max_members INTEGER CHECK (max_members IS NULL OR max_members >= 1),
  max_communities INTEGER CHECK (max_communities IS NULL OR max_communities >= 1),
  max_audio_previews_per_community INTEGER CHECK (max_audio_previews_per_community IS NULL OR max_audio_previews_per_community >= 0),
  extra_communities_available BOOLEAN NOT NULL DEFAULT FALSE,
  shared_community BOOLEAN NOT NULL DEFAULT FALSE,
  chat_ai_monthly_units INTEGER NOT NULL DEFAULT 0 CHECK (chat_ai_monthly_units >= 0),
  lifetime BOOLEAN NOT NULL DEFAULT FALSE,
  founder_limit INTEGER,
  features JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE plans ALTER COLUMN max_members DROP NOT NULL;
ALTER TABLE plans DROP CONSTRAINT IF EXISTS plans_max_members_check;
ALTER TABLE plans ADD CONSTRAINT plans_max_members_check CHECK (max_members IS NULL OR max_members >= 1);
ALTER TABLE plans ADD COLUMN IF NOT EXISTS max_communities INTEGER;
ALTER TABLE plans ADD COLUMN IF NOT EXISTS max_audio_previews_per_community INTEGER;
ALTER TABLE plans ADD COLUMN IF NOT EXISTS extra_communities_available BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE plans DROP CONSTRAINT IF EXISTS plans_max_communities_check;
ALTER TABLE plans ADD CONSTRAINT plans_max_communities_check CHECK (max_communities IS NULL OR max_communities >= 1);
ALTER TABLE plans DROP CONSTRAINT IF EXISTS plans_max_audio_previews_per_community_check;
ALTER TABLE plans ADD CONSTRAINT plans_max_audio_previews_per_community_check CHECK (max_audio_previews_per_community IS NULL OR max_audio_previews_per_community >= 0);

INSERT INTO plans (id, name, monthly_price_cents, max_songs, audio_quota_bytes,
  max_audio_file_bytes, max_members, max_communities, max_audio_previews_per_community,
  extra_communities_available, shared_community, chat_ai_monthly_units,
  lifetime, founder_limit, features)
VALUES
 ('essential', 'Essencial', 0, 30, 104857600, 10485760, 3, 1, 10, FALSE, TRUE, 0, FALSE, NULL,
  '{"lyrics":true,"chords":true,"basic_projection":false,"audio_preview_upload":true,"chat_ai":false}'::jsonb),
 ('community', 'Comunidade', 2990, 100, 1610612736, 10485760, NULL, 3, 100, FALSE, TRUE, 0, FALSE, NULL,
  '{"full_projection":true,"projection":true,"audio_formats":["mp3","m4a","ogg"],"custom_themes":true,"unlimited_members":true}'::jsonb),
 ('pro', 'Pro', 5990, 200, 5368709120, 10485760, NULL, 10, NULL, TRUE, TRUE, 1000, FALSE, NULL,
  '{"full_projection":true,"projection":true,"audio_formats":["mp3","m4a","ogg"],"custom_themes":true,"unlimited_members":true,"audio_previews_follow_song_limit":true,"chat_ai":true,"chat_ai_addon":true}'::jsonb),
 ('founders_lifetime', 'Vitalício Fundadores', 64900, 100, 1610612736, 10485760, NULL, 3, 100, FALSE, TRUE, 0, TRUE, 50,
  '{"full_projection":true,"projection":true,"audio_formats":["mp3","m4a","ogg"],"custom_themes":true,"unlimited_members":true,"chat_ai":false,"chat_ai_addon":true}'::jsonb)
ON CONFLICT (id) DO UPDATE SET
 name = EXCLUDED.name, monthly_price_cents = EXCLUDED.monthly_price_cents,
 max_songs = EXCLUDED.max_songs, audio_quota_bytes = EXCLUDED.audio_quota_bytes,
 max_audio_file_bytes = EXCLUDED.max_audio_file_bytes, max_members = EXCLUDED.max_members,
 max_communities = EXCLUDED.max_communities,
 max_audio_previews_per_community = EXCLUDED.max_audio_previews_per_community,
 extra_communities_available = EXCLUDED.extra_communities_available,
 shared_community = EXCLUDED.shared_community, chat_ai_monthly_units = EXCLUDED.chat_ai_monthly_units,
 lifetime = EXCLUDED.lifetime, founder_limit = EXCLUDED.founder_limit, features = EXCLUDED.features;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE,
  password_hash TEXT,
  display_name TEXT NOT NULL DEFAULT '',
  platform_role TEXT NOT NULL DEFAULT 'user' CHECK (platform_role IN ('super_admin','user')),
  auth_provider TEXT NOT NULL DEFAULT 'password' CHECK (auth_provider IN ('password','google')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (email IS NOT NULL OR auth_provider = 'google')
);

ALTER TABLE communities ADD COLUMN IF NOT EXISTS owner_user_id UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE communities ADD COLUMN IF NOT EXISTS invite_token_lyrics_hash TEXT;
ALTER TABLE communities ADD COLUMN IF NOT EXISTS invite_token_chords_hash TEXT;

CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id TEXT NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL REFERENCES plans(id),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('trialing','active','past_due','canceled','expired')),
  starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ends_at TIMESTAMPTZ,
  lifetime BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_subscriptions_community_active ON subscriptions (community_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS community_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id TEXT NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner','editor','chords_viewer','lyrics_viewer')),
  nickname TEXT NOT NULL DEFAULT '',
  pin_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (community_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_community_members_role ON community_members (community_id, role);

CREATE TABLE IF NOT EXISTS community_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES community_members(id) ON DELETE CASCADE,
  device_token_hash TEXT NOT NULL UNIQUE,
  device_name TEXT NOT NULL DEFAULT '',
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_community_devices_member_active ON community_devices (member_id, last_seen_at DESC) WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS community_songs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id TEXT NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  lyrics TEXT NOT NULL DEFAULT '',
  chords TEXT NOT NULL DEFAULT '',
  audio_path TEXT,
  audio_size_bytes BIGINT NOT NULL DEFAULT 0 CHECK (audio_size_bytes >= 0),
  audio_mime_type TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_community_songs_community ON community_songs (community_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_community_songs_audio ON community_songs (community_id) WHERE audio_size_bytes > 0;

CREATE TABLE IF NOT EXISTS ai_usage_monthly (
  community_id TEXT NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  usage_month DATE NOT NULL,
  units_used INTEGER NOT NULL DEFAULT 0 CHECK (units_used >= 0),
  addon_units INTEGER NOT NULL DEFAULT 0 CHECK (addon_units >= 0),
  PRIMARY KEY (community_id, usage_month)
);
