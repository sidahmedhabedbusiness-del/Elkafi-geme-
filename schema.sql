-- El-Kafi Games Platform (games.elkafi.app) - Cloudflare D1 Schema
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'player' CHECK (role IN ('player', 'dev', 'admin')),
  xp INTEGER NOT NULL DEFAULT 0,
  is_suspended INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_credentials (
  user_id TEXT PRIMARY KEY,
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  iterations INTEGER NOT NULL DEFAULT 100000,
  email_verified INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS auth_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  user_agent TEXT,
  ip_hint TEXT,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS games (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title_ar TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_ar TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'arcade',
  orientation TEXT NOT NULL DEFAULT 'any' CHECK (orientation IN ('portrait', 'landscape', 'any')),
  thumbnail_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_review', 'changes_requested', 'live', 'rejected', 'suspended')),
  active_version_id TEXT,
  developer_id TEXT NOT NULL,
  plays_count INTEGER NOT NULL DEFAULT 0,
  avg_session_sec INTEGER NOT NULL DEFAULT 0,
  max_score_per_sec REAL NOT NULL DEFAULT 50.0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (developer_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS game_versions (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  version_tag TEXT NOT NULL,
  r2_prefix TEXT NOT NULL,
  entry_file TEXT NOT NULL DEFAULT 'index.html',
  bundle_size_kb INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_review', 'changes_requested', 'approved', 'rejected')),
  submitted_at INTEGER,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS game_reviews (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  version_id TEXT NOT NULL,
  reviewer_id TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('approved', 'changes_requested', 'rejected', 'suspended')),
  feedback_note TEXT NOT NULL DEFAULT '',
  checklist_json TEXT NOT NULL DEFAULT '{}',
  reviewed_at INTEGER NOT NULL,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
  FOREIGN KEY (version_id) REFERENCES game_versions(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewer_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS play_sessions (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  version_id TEXT,
  user_id TEXT,
  session_secret TEXT NOT NULL,
  started_at INTEGER NOT NULL,
  ended_at INTEGER,
  last_ad_at INTEGER,
  last_score_at INTEGER,
  device_type TEXT DEFAULT 'mobile',
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cloud_saves (
  user_id TEXT NOT NULL,
  game_id TEXT NOT NULL,
  save_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, game_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS leaderboards (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  session_id TEXT NOT NULL,
  verified INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS game_errors (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  version_id TEXT NOT NULL,
  error_message TEXT NOT NULL,
  stack_trace TEXT,
  user_agent TEXT,
  occurrences INTEGER NOT NULL DEFAULT 1,
  last_seen_at INTEGER NOT NULL,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS platform_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_games_status ON games(status);
CREATE INDEX IF NOT EXISTS idx_games_dev ON games(developer_id);
CREATE INDEX IF NOT EXISTS idx_versions_game ON game_versions(game_id);
CREATE INDEX IF NOT EXISTS idx_versions_status ON game_versions(status);
CREATE INDEX IF NOT EXISTS idx_leaderboards_game_score ON leaderboards(game_id, score DESC);
CREATE INDEX IF NOT EXISTS idx_errors_game_seen ON game_errors(game_id, last_seen_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON auth_sessions(user_id);

INSERT OR IGNORE INTO platform_settings (key, value, updated_at) VALUES
  ('ads_enabled', 'true', 1766094647),
  ('midgame_cooldown_sec', '180', 1766094647),
  ('max_bundle_mb', '50', 1766094647),
  ('maintenance_mode', 'false', 1766094647);
