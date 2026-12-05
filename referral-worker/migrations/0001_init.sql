-- One invite code per player per game. device = SHA-256 of the app-scoped Android ID (never the raw ID).
CREATE TABLE IF NOT EXISTS codes (
  game TEXT NOT NULL,
  device TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  created INTEGER NOT NULL,
  PRIMARY KEY (game, device)
);
-- One row per invited player per game. status: pending -> qualified (friend reached the level).
-- credited = 1 when the inviter earned a reward for it (0 once the inviter is over the cap).
-- collected = 1 once the inviter's game has handed the reward out.
CREATE TABLE IF NOT EXISTS referrals (
  game TEXT NOT NULL,
  device TEXT NOT NULL,
  code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  credited INTEGER NOT NULL DEFAULT 0,
  collected INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL,
  qualified_at INTEGER,
  PRIMARY KEY (game, device)
);
CREATE INDEX IF NOT EXISTS referrals_by_code ON referrals (code, status, collected);
