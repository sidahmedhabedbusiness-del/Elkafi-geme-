-- ============================================================================
-- El-Kafi Games Platform v7 — Safe Additive Migration (Run ONCE in D1 Console)
-- Adds: Tournaments, Social Follows, Developer Rating Replies, Daily Check-ins,
--       Per-Game Custom Achievements, Admin Webhook Settings (Telegram/Discord).
-- 100% additive & idempotent: never drops tables or deletes existing data.
-- ============================================================================

-- 1) Tournaments
CREATE TABLE IF NOT EXISTS tournaments (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  description_ar TEXT DEFAULT '',
  prize_text TEXT DEFAULT '',
  xp_reward INTEGER NOT NULL DEFAULT 150,
  starts_at INTEGER NOT NULL,
  ends_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'ended')),
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS tournament_entries (
  tournament_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  best_score INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  joined_at INTEGER NOT NULL,
  PRIMARY KEY (tournament_id, user_id)
);

-- 2) Social Follow Graph
CREATE TABLE IF NOT EXISTS user_follows (
  follower_id TEXT NOT NULL,
  target_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (follower_id, target_id)
);

-- 3) Official Developer Replies to Ratings
CREATE TABLE IF NOT EXISTS rating_replies (
  game_id TEXT NOT NULL,
  rating_user_id TEXT NOT NULL,
  replier_id TEXT NOT NULL,
  reply_text TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (game_id, rating_user_id)
);

-- 4) Daily Check-In Rewards
CREATE TABLE IF NOT EXISTS daily_checkins (
  user_id TEXT NOT NULL,
  day TEXT NOT NULL,
  streak_day INTEGER NOT NULL DEFAULT 1,
  xp_awarded INTEGER NOT NULL DEFAULT 10,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, day)
);

-- 5) Per-Game Custom Achievements (via PlaySDK v3.1)
CREATE TABLE IF NOT EXISTS game_achievements (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  code TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  description_ar TEXT DEFAULT '',
  icon TEXT NOT NULL DEFAULT '🏅',
  xp_reward INTEGER NOT NULL DEFAULT 20,
  created_at INTEGER NOT NULL,
  UNIQUE(game_id, code)
);

CREATE TABLE IF NOT EXISTS user_game_achievements (
  user_id TEXT NOT NULL,
  game_id TEXT NOT NULL,
  code TEXT NOT NULL,
  unlocked_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, game_id, code)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_tournaments_status ON tournaments(status, ends_at DESC);
CREATE INDEX IF NOT EXISTS idx_tournaments_game ON tournaments(game_id, status);
CREATE INDEX IF NOT EXISTS idx_t_entries_score ON tournament_entries(tournament_id, best_score DESC);
CREATE INDEX IF NOT EXISTS idx_follows_target ON user_follows(target_id);
CREATE INDEX IF NOT EXISTS idx_checkins_user ON daily_checkins(user_id, day DESC);
CREATE INDEX IF NOT EXISTS idx_game_ach_game ON game_achievements(game_id);

-- Webhook & Embed Defaults (idempotent)
INSERT OR IGNORE INTO platform_settings (key, value, updated_at) VALUES
  ('discord_webhook_url', '', 1766094647),
  ('telegram_bot_token', '', 1766094647),
  ('telegram_chat_id', '', 1766094647),
  ('embeds_enabled', 'true', 1766094647);
