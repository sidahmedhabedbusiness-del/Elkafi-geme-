-- ============================================================================
-- El-Kafi Games Platform v6 — Safe Migration (Run ONCE in Cloudflare D1 Console)
-- 100% additive & idempotent: never drops existing tables or loses player data.
-- Works whether your DB started from schema.sql (v1), v3, v4, or v5!
-- ============================================================================

-- 1) Ensure v5/v4/v3 tables exist if upgrading from an older DB
CREATE TABLE IF NOT EXISTS earnings_ledger (
  id TEXT PRIMARY KEY,
  developer_id TEXT NOT NULL,
  game_id TEXT NOT NULL,
  session_id TEXT,
  source_type TEXT NOT NULL CHECK (source_type IN ('midgame_ad', 'rewarded_ad', 'bonus')),
  gross_usd REAL NOT NULL DEFAULT 0,
  dev_share_usd REAL NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS payout_requests (
  id TEXT PRIMARY KEY,
  developer_id TEXT NOT NULL,
  amount_usd REAL NOT NULL,
  method TEXT NOT NULL,
  destination TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'rejected')),
  note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS developer_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  studio_name TEXT NOT NULL,
  portfolio_url TEXT DEFAULT '',
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_note TEXT DEFAULT '',
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id TEXT PRIMARY KEY,
  room TEXT NOT NULL DEFAULT 'global',
  user_id TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS game_favorites (
  user_id TEXT NOT NULL,
  game_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, game_id)
);

CREATE TABLE IF NOT EXISTS game_ratings (
  user_id TEXT NOT NULL,
  game_id TEXT NOT NULL,
  stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  comment TEXT DEFAULT '',
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, game_id)
);

CREATE TABLE IF NOT EXISTS file_compression_stats (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  version_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  raw_bytes INTEGER NOT NULL,
  stored_bytes INTEGER NOT NULL,
  encoding TEXT NOT NULL DEFAULT 'none',
  created_at INTEGER NOT NULL
);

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

CREATE TABLE IF NOT EXISTS custom_ads (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  cta_text TEXT DEFAULT 'زيارة الرابط',
  cta_url TEXT DEFAULT '',
  ad_type TEXT NOT NULL DEFAULT 'image',
  placement TEXT NOT NULL DEFAULT 'banner_home',
  html_code TEXT DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1,
  impressions INTEGER NOT NULL DEFAULT 0,
  clicks INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

-- 2) NEW v6: Unified Cloud Save Slots (replaces localStorage-only saves)
CREATE TABLE IF NOT EXISTS cloud_save_slots (
  user_id TEXT NOT NULL,
  game_id TEXT NOT NULL,
  slot TEXT NOT NULL DEFAULT 'default',
  save_json TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, game_id, slot)
);

-- 3) NEW v6: Unified Error Telemetry Table (resolves v1 vs v5 game_errors column mismatch!)
CREATE TABLE IF NOT EXISTS game_error_logs (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  version_id TEXT DEFAULT '',
  message TEXT NOT NULL,
  source TEXT DEFAULT '',
  line INTEGER DEFAULT 0,
  col INTEGER DEFAULT 0,
  stack_trace TEXT DEFAULT '',
  user_agent TEXT DEFAULT '',
  occurrences INTEGER NOT NULL DEFAULT 1,
  resolved INTEGER NOT NULL DEFAULT 0,
  first_seen_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL
);

-- 4) NEW v6: Achievements System
CREATE TABLE IF NOT EXISTS user_achievements (
  user_id TEXT NOT NULL,
  code TEXT NOT NULL,
  unlocked_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, code)
);

-- 5) NEW v6: Weekly Challenges & Progress
CREATE TABLE IF NOT EXISTS weekly_challenges (
  id TEXT PRIMARY KEY,
  game_id TEXT,
  title_ar TEXT NOT NULL,
  description_ar TEXT DEFAULT '',
  challenge_type TEXT NOT NULL DEFAULT 'play_sessions',
  target_value INTEGER NOT NULL DEFAULT 3,
  xp_reward INTEGER NOT NULL DEFAULT 50,
  starts_at INTEGER NOT NULL,
  ends_at INTEGER NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS user_challenge_claims (
  user_id TEXT NOT NULL,
  challenge_id TEXT NOT NULL,
  claimed_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, challenge_id)
);

-- 6) NEW v6: User Notifications Center
CREATE TABLE IF NOT EXISTS user_notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'info',
  title TEXT NOT NULL,
  body TEXT DEFAULT '',
  link TEXT DEFAULT '',
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

-- 7) NEW v6: Daily Activity Log (powers profile activity heatmap & admin charts)
CREATE TABLE IF NOT EXISTS daily_stats (
  day TEXT NOT NULL,
  game_id TEXT NOT NULL DEFAULT '__all__',
  plays INTEGER NOT NULL DEFAULT 0,
  unique_players INTEGER NOT NULL DEFAULT 0,
  scores_submitted INTEGER NOT NULL DEFAULT 0,
  ad_impressions INTEGER NOT NULL DEFAULT 0,
  revenue_usd REAL NOT NULL DEFAULT 0,
  PRIMARY KEY (day, game_id)
);

-- 8) NEW v6: User Play Days (for mini activity calendar on /account)
CREATE TABLE IF NOT EXISTS user_play_days (
  user_id TEXT NOT NULL,
  day TEXT NOT NULL,
  sessions INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (user_id, day)
);

-- 9) NEW v6: Leaderboards (safe best-score view table compatible with ALL old schemas!)
CREATE TABLE IF NOT EXISTS game_best_scores (
  game_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  session_id TEXT DEFAULT '',
  verified INTEGER NOT NULL DEFAULT 1,
  plays_at_record INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (game_id, user_id)
);

-- 10) NEW v6: Rate Limit Buckets (lightweight D1 guard against abuse)
CREATE TABLE IF NOT EXISTS rate_limits (
  bucket TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0,
  reset_at INTEGER NOT NULL
);

-- 11) NEW v6: Indexes for fast mobile queries
CREATE INDEX IF NOT EXISTS idx_best_scores_game ON game_best_scores(game_id, score DESC);
CREATE INDEX IF NOT EXISTS idx_cloud_slots_user ON cloud_save_slots(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_err_logs_game ON game_error_logs(game_id, resolved, last_seen_at DESC);
CREATE INDEX IF NOT EXISTS idx_notif_user ON user_notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_challenges_active ON weekly_challenges(is_active, ends_at DESC);
CREATE INDEX IF NOT EXISTS idx_daily_stats_day ON daily_stats(day DESC);
CREATE INDEX IF NOT EXISTS idx_play_sessions_user_time ON play_sessions(user_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_play_sessions_game_time ON play_sessions(game_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_ratings_game ON game_ratings(game_id);
CREATE INDEX IF NOT EXISTS idx_fav_user ON game_favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_room_time ON chat_messages(room, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_status ON game_reports(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_earnings_dev ON earnings_ledger(developer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payouts_status ON payout_requests(status, created_at DESC);

-- 12) Default v6 Settings (always includes updated_at NOT NULL!)
INSERT OR IGNORE INTO platform_settings (key, value, updated_at) VALUES
  ('featured_game_id', '', 1766094647),
  ('announcement_text', '', 1766094647),
  ('maintenance_mode', 'false', 1766094647),
  ('feature_flags', '{"offline":true,"chat":true,"challenges":true,"virtual_dpad":true,"ai_recommend":true,"leaderboard":true,"cloud_save":true}', 1766094647),
  ('ads_enabled', 'true', 1766094647),
  ('midgame_cooldown_sec', '180', 1766094647),
  ('max_bundle_mb', '25', 1766094647),
  ('rev_share_percent', '70', 1766094647),
  ('ecpm_midgame_usd', '1.80', 1766094647),
  ('ecpm_rewarded_usd', '3.50', 1766094647),
  ('min_payout_usd', '10', 1766094647),
  ('adsense_client_id', '', 1766094647),
  ('ad_daily_cap_per_session', '8', 1766094647),
  ('allow_public_registration', 'true', 1766094647);

-- 13) Seed starter weekly challenges (idempotent)
INSERT OR IGNORE INTO weekly_challenges (id, game_id, title_ar, description_ar, challenge_type, target_value, xp_reward, starts_at, ends_at, is_active, created_at) VALUES
  ('ch_play_3', NULL, 'بداية الحماس', 'العب 3 جلسات في أي لعبة على المنصة هذا الأسبوع.', 'play_sessions', 3, 40, 1735000000, 1900000000, 1, 1766094647),
  ('ch_rate_1', NULL, 'صوتك يهمنا', 'قيّم لعبة واحدة بتعليق مفيد لمساعدة اللاعبين.', 'rate_games', 1, 30, 1735000000, 1900000000, 1, 1766094647),
  ('ch_score_1', NULL, 'محطم الأرقام', 'سجّل نتيجتك في لوحة الصدارة لأي لعبة.', 'submit_scores', 1, 50, 1735000000, 1900000000, 1, 1766094647);
