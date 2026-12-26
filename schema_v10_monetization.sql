-- ============================================================================
-- El-Kafi Games Platform v10 — Monetization, Rewards, Referrals & Sponsors
-- 100% additive & idempotent. Tailored for Mauritania (Bankily/Sedad/Masrvi).
-- ============================================================================

CREATE TABLE IF NOT EXISTS coin_wallets (
  user_id TEXT PRIMARY KEY,
  coins_balance INTEGER NOT NULL DEFAULT 0,
  total_earned INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS coin_transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  delta INTEGER NOT NULL,
  kind TEXT NOT NULL DEFAULT 'bonus',
  ref_id TEXT DEFAULT '',
  note TEXT DEFAULT '',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS referral_codes (
  user_id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS referrals (
  invitee_id TEXT PRIMARY KEY,
  inviter_id TEXT NOT NULL,
  code TEXT NOT NULL,
  ip_hint TEXT DEFAULT '',
  verified INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  verified_at INTEGER
);

CREATE TABLE IF NOT EXISTS reward_items (
  id TEXT PRIMARY KEY,
  title_ar TEXT NOT NULL,
  description_ar TEXT DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'cosmetic' CHECK (kind IN ('cosmetic', 'mobile_credit', 'cash_payout', 'vip')),
  coin_cost INTEGER NOT NULL DEFAULT 100,
  mru_value INTEGER NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT -1,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS reward_redemptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  item_title TEXT NOT NULL,
  coin_cost INTEGER NOT NULL,
  delivery_method TEXT NOT NULL DEFAULT 'digital',
  destination TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_note TEXT DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sponsor_orders (
  id TEXT PRIMARY KEY,
  advertiser_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  package_type TEXT NOT NULL DEFAULT 'banner_home',
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  target_url TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  amount_mru INTEGER NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL DEFAULT 'bankily',
  tx_ref TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_note TEXT DEFAULT '',
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
);

CREATE TABLE IF NOT EXISTS revenue_settlements (
  id TEXT PRIMARY KEY,
  period_month TEXT NOT NULL,
  real_revenue_usd REAL NOT NULL DEFAULT 0,
  dev_pool_usd REAL NOT NULL DEFAULT 0,
  platform_usd REAL NOT NULL DEFAULT 0,
  distributed_devs INTEGER NOT NULL DEFAULT 0,
  notes TEXT DEFAULT '',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS developer_confirmed_earnings (
  id TEXT PRIMARY KEY,
  developer_id TEXT NOT NULL,
  settlement_id TEXT NOT NULL,
  amount_usd REAL NOT NULL DEFAULT 0,
  source_type TEXT NOT NULL DEFAULT 'settlement',
  note TEXT DEFAULT '',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS game_tips (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  developer_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  coins_amount INTEGER NOT NULL,
  dev_coins INTEGER NOT NULL,
  fee_coins INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS user_cosmetics (
  user_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  equipped INTEGER NOT NULL DEFAULT 1,
  unlocked_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, item_id)
);

CREATE INDEX IF NOT EXISTS idx_coin_tx_user ON coin_transactions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_referrals_inviter ON referrals(inviter_id, verified);
CREATE INDEX IF NOT EXISTS idx_redemptions_status ON reward_redemptions(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sponsor_orders_status ON sponsor_orders(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_dev_confirmed ON developer_confirmed_earnings(developer_id, created_at DESC);

INSERT OR IGNORE INTO platform_settings (key, value, updated_at) VALUES
  ('mru_per_usd', '40', 1766094647),
  ('referral_bonus_coins', '40', 1766094647),
  ('referral_invitee_coins', '20', 1766094647),
  ('tip_platform_fee_pct', '10', 1766094647),
  ('pay_bankily_number', '', 1766094647),
  ('pay_sedad_number', '', 1766094647),
  ('pay_masrvi_number', '', 1766094647),
  ('monthly_reward_budget_mru', '5000', 1766094647);

INSERT OR IGNORE INTO reward_items (id, title_ar, description_ar, kind, coin_cost, mru_value, stock, is_active, created_at) VALUES
  ('rw_frame_gold', 'إطار البطل الذهبي', 'إطار ذهبي أنيق يظهر في ملفك الشخصي', 'cosmetic', 80, 0, -1, 1, 1766094647),
  ('rw_title_legend', 'لقب: أسطورة الكافي', 'لقب حصري للمنافسين الأوائل', 'cosmetic', 150, 0, -1, 1, 1766094647),
  ('rw_credit_50', 'رصيد إنترنت 50 MRU', 'موريتل أو ماتل أو شنقيتل (مراجعة خلال 24 ساعة)', 'mobile_credit', 250, 50, 20, 1, 1766094647),
  ('rw_payout_100', 'سحب محلي 100 MRU', 'عبر بنكيلي أو سداد أو مصرفي (مراجعة يدوية)', 'cash_payout', 500, 100, 10, 1, 1766094647);
