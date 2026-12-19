-- Run ONCE in Cloudflare D1 Console (elkafi-games-db) to enable v5 features (45 new zero-cost features) without losing any data.
-- Safe to run even if some tables already exist.

CREATE TABLE IF NOT EXISTS game_reports (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  user_id TEXT,
  reason TEXT NOT NULL,
  details TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
  admin_note TEXT DEFAULT '',
  created_at INTEGER NOT NULL,
  resolved_at INTEGER
);

CREATE TABLE IF NOT EXISTS game_errors (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  message TEXT NOT NULL,
  source TEXT DEFAULT '',
  line INTEGER DEFAULT 0,
  user_agent TEXT DEFAULT '',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS user_streaks (
  user_id TEXT PRIMARY KEY,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_play_day TEXT DEFAULT '',
  total_sessions INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS rating_helpful_votes (
  voter_id TEXT NOT NULL,
  game_id TEXT NOT NULL,
  rating_user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (voter_id, game_id, rating_user_id)
);

CREATE INDEX IF NOT EXISTS idx_reports_status ON game_reports(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_errors_game_time ON game_errors(game_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_helpful_game ON rating_helpful_votes(game_id, rating_user_id);

-- Default v5 platform settings (only inserted if missing)
INSERT OR IGNORE INTO platform_settings (key, value) VALUES ('featured_game_id', '');
INSERT OR IGNORE INTO platform_settings (key, value) VALUES ('announcement_text', '');
INSERT OR IGNORE INTO platform_settings (key, value) VALUES ('maintenance_mode', '0');
INSERT OR IGNORE INTO platform_settings (key, value) VALUES ('feature_flags', '{"offline":true,"chat":true,"challenges":true,"virtual_dpad":true}');
