-- kol-fxr D1 — one table for every library slot (preset · palette · pattern · type), `kind` discriminates.
-- `spec` is the item as the app stores it (its envelope included). SOFT DELETE: a tombstone, never a
-- removed row — a stale client's hydrate must not resurrect what another machine deleted.
-- Apply: `pnpm api:schema` (remote) · `pnpm api:schema:local` (wrangler dev's SQLite).
-- A database made before accounts (plan 43, 2026-10-28) also needs `api/migrations/0001-accounts.sql` once.
CREATE TABLE IF NOT EXISTS documents (
  id         TEXT PRIMARY KEY,
  kind       TEXT NOT NULL,
  name       TEXT,
  spec       TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  deleted    INTEGER NOT NULL DEFAULT 0,
  user_id    TEXT
);
CREATE INDEX IF NOT EXISTS documents_kind_deleted ON documents (kind, deleted);

-- ACCOUNTS (plan 43 W2). A password is PBKDF2-SHA256 (100k, workerd's cap) with its own salt; a session
-- stores the SHA-256 of its token, never the token. Sign-up only through an invite (2.4): one use each.
CREATE TABLE IF NOT EXISTS users (
  id         TEXT PRIMARY KEY,
  email      TEXT NOT NULL UNIQUE,
  name       TEXT NOT NULL DEFAULT '',
  avatar     TEXT,
  pw_hash    TEXT NOT NULL,
  pw_salt    TEXT NOT NULL,
  prefs      TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS invites (
  token      TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  used_by    TEXT
);
CREATE INDEX IF NOT EXISTS documents_user ON documents (user_id);

-- INVITE REQUESTS (2026-10-28): `/join` with no invite link asks for one. A request is name + email, one row per email; the
-- signed-in user sees the open ones on /account and turns one into an invite link (`handled_at` set). No email is sent.
CREATE TABLE IF NOT EXISTS invite_requests (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL DEFAULT '',
  email      TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  handled_at INTEGER
);

-- VERSIONS (plan 61 4.2, 2026-11-28): a file's history on the account, one row per version, the newest 30 a file. A database
-- made before it also needs `api/migrations/0002-versions.sql` once (the same statements).
CREATE TABLE IF NOT EXISTS versions (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL,
  file_id     TEXT NOT NULL,
  at          INTEGER NOT NULL,
  recorded_at INTEGER NOT NULL,
  item        TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS versions_user_file ON versions (user_id, file_id, recorded_at);
