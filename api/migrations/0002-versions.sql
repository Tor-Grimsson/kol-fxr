-- plan 61 4.2 (2026-11-28): version history on the account. Run ONCE on a database made before it; `api/schema.sql` carries
-- the same table for a new one. Local: wrangler d1 execute kol-fxr --local --file api/migrations/0002-versions.sql --config api/wrangler.toml
-- One row per version: `item` is the stored file as it was. The newest 30 per file are kept; a deleted file's go with it.
CREATE TABLE IF NOT EXISTS versions (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL,
  file_id     TEXT NOT NULL,
  at          INTEGER NOT NULL,
  recorded_at INTEGER NOT NULL,
  item        TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS versions_user_file ON versions (user_id, file_id, recorded_at);
