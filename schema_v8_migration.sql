-- Elkafi Games v8 additive migration
-- Safe to run multiple times on existing D1 databases.

CREATE TABLE IF NOT EXISTS telegram_links (
  user_id TEXT PRIMARY KEY,
  chat_id TEXT UNIQUE NOT NULL,
  username TEXT NOT NULL DEFAULT '',
  linked_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS telegram_link_codes (
  code TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_tg_links_chat ON telegram_links(chat_id);
CREATE INDEX IF NOT EXISTS idx_tg_codes_exp ON telegram_link_codes(expires_at);
CREATE INDEX IF NOT EXISTS idx_best_scores_game_updated ON game_best_scores(game_id, updated_at DESC, score DESC);
CREATE INDEX IF NOT EXISTS idx_play_sessions_game_ended ON play_sessions(game_id, ended_at);
