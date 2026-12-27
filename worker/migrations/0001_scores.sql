-- One row per player per day. The first result sent is the one that stands.
CREATE TABLE scores (
  day TEXT NOT NULL,
  player TEXT NOT NULL,
  score INTEGER NOT NULL,
  -- The scoring answer of each round, as a JSON list. Null where nothing was caught.
  catches TEXT NOT NULL,
  PRIMARY KEY (day, player)
) WITHOUT ROWID;

-- Running totals, so comparing a score never means reading every player's row.
CREATE TABLE score_counts (
  day TEXT NOT NULL,
  score INTEGER NOT NULL,
  players INTEGER NOT NULL,
  PRIMARY KEY (day, score)
) WITHOUT ROWID;

CREATE TABLE catch_counts (
  day TEXT NOT NULL,
  round INTEGER NOT NULL,
  answer TEXT NOT NULL,
  players INTEGER NOT NULL,
  PRIMARY KEY (day, round, answer)
) WITHOUT ROWID;

-- Part of the same write as the row itself, so totals and rows cannot disagree.
CREATE TRIGGER count_score AFTER INSERT ON scores
BEGIN
  INSERT INTO score_counts (day, score, players) VALUES (NEW.day, NEW.score, 1)
    ON CONFLICT (day, score) DO UPDATE SET players = players + 1;
  INSERT INTO catch_counts (day, round, answer, players)
    SELECT NEW.day, key, value, 1 FROM json_each(NEW.catches) WHERE value IS NOT NULL
    ON CONFLICT (day, round, answer) DO UPDATE SET players = players + 1;
END;
