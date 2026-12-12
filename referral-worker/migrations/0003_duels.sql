-- Friend Duels: one seeded crate, the creator's score (and score-per-second "ghost" trace), and everyone who played it.
CREATE TABLE IF NOT EXISTS duels (
  code TEXT PRIMARY KEY,
  game TEXT NOT NULL,
  creator TEXT NOT NULL,
  seed INTEGER NOT NULL,
  score INTEGER NOT NULL,
  trace TEXT NOT NULL DEFAULT '[]',
  ref TEXT NOT NULL DEFAULT '',
  parent TEXT NOT NULL DEFAULT '',
  created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS duels_by_creator ON duels (game, creator, created DESC);
CREATE TABLE IF NOT EXISTS duel_plays (
  code TEXT NOT NULL,
  player TEXT NOT NULL,
  score INTEGER NOT NULL,
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL,
  PRIMARY KEY (code, player)
);
CREATE INDEX IF NOT EXISTS duel_plays_by_player ON duel_plays (player, updated DESC);
