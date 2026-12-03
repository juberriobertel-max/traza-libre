CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  event TEXT NOT NULL CHECK (event IN ('search', 'filter', 'download', 'family_view')),
  locale TEXT NOT NULL,
  family_id TEXT NOT NULL,
  category TEXT NOT NULL,
  sort TEXT NOT NULL,
  term TEXT NOT NULL,
  zero_results INTEGER
);

CREATE INDEX IF NOT EXISTS events_by_type_date ON events (event, created_at);

CREATE TABLE IF NOT EXISTS family_downloads (
  family_id TEXT NOT NULL,
  day TEXT NOT NULL,
  total INTEGER NOT NULL CHECK (total >= 0),
  PRIMARY KEY (family_id, day)
);

CREATE TABLE IF NOT EXISTS family_requests (
  id INTEGER PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  description TEXT NOT NULL,
  version TEXT NOT NULL,
  locale TEXT NOT NULL
);
