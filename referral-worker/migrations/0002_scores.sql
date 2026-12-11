-- Game leaderboards (Hall of Fame). One best score per player per board (and per day for the daily board).
-- player = random 64-hex id made once in the game's save (no personal data).
CREATE TABLE IF NOT EXISTS players (
  game TEXT NOT NULL,
  player TEXT NOT NULL,
  name TEXT NOT NULL,
  cat TEXT NOT NULL DEFAULT '',
  created INTEGER NOT NULL,
  PRIMARY KEY (game, player)
);
CREATE TABLE IF NOT EXISTS scores (
  game TEXT NOT NULL,
  board TEXT NOT NULL,
  day TEXT NOT NULL DEFAULT '',
  player TEXT NOT NULL,
  score INTEGER NOT NULL,
  updated INTEGER NOT NULL,
  PRIMARY KEY (game, board, day, player)
);
CREATE INDEX IF NOT EXISTS scores_rank ON scores (game, board, day, score DESC);
