-- Run ONCE in Cloudflare D1 Console (elkafi-games-db) to enable v4 features without losing data
CREATE TABLE IF NOT EXISTS developer_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  studio_name TEXT NOT NULL,
  portfolio_url TEXT DEFAULT '',
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_note TEXT DEFAULT '',
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id TEXT PRIMARY KEY,
  room TEXT NOT NULL DEFAULT 'global',
  user_id TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS game_favorites (
  user_id TEXT NOT NULL,
  game_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, game_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS game_ratings (
  user_id TEXT NOT NULL,
  game_id TEXT NOT NULL,
  stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  comment TEXT DEFAULT '',
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, game_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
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

CREATE INDEX IF NOT EXISTS idx_chat_room_time ON chat_messages(room, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_devreq_status ON developer_requests(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ratings_game ON game_ratings(game_id);
CREATE INDEX IF NOT EXISTS idx_fav_user ON game_favorites(user_id);
