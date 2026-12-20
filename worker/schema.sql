CREATE TABLE IF NOT EXISTS suggestions (
  id TEXT PRIMARY KEY,
  message TEXT NOT NULL CHECK (length(message) BETWEEN 4 AND 600),
  created_at TEXT NOT NULL
);
