-- Run once in Cloudflare D1 Console to enable Earnings & Payouts on existing elkafi-games-db
CREATE TABLE IF NOT EXISTS earnings_ledger (
  id TEXT PRIMARY KEY,
  developer_id TEXT NOT NULL,
  game_id TEXT NOT NULL,
  session_id TEXT,
  source_type TEXT NOT NULL CHECK (source_type IN ('midgame_ad', 'rewarded_ad', 'bonus')),
  gross_usd REAL NOT NULL DEFAULT 0,
  dev_share_usd REAL NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (developer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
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
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (developer_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_earnings_dev ON earnings_ledger(developer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_earnings_game ON earnings_ledger(game_id);
CREATE INDEX IF NOT EXISTS idx_payouts_status ON payout_requests(status, created_at DESC);

INSERT OR IGNORE INTO platform_settings (key, value, updated_at) VALUES
  ('rev_share_percent', '70', 1766094647),
  ('ecpm_midgame_usd', '1.80', 1766094647),
  ('ecpm_rewarded_usd', '3.50', 1766094647),
  ('min_payout_usd', '10', 1766094647);
