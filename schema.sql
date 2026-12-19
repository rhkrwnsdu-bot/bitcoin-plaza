-- 비트코인 광장 — D1 스키마
-- 적용: npx wrangler d1 execute plaza-db --remote --file=./schema.sql
-- (로컬 개발용: npx wrangler d1 execute plaza-db --local --file=./schema.sql)

CREATE TABLE IF NOT EXISTS users (
  handle     TEXT PRIMARY KEY,          -- 아이디 (^[a-z0-9_]{3,16}$)
  pw_hash    TEXT NOT NULL,             -- PBKDF2-SHA256 결과(hex)
  pw_salt    TEXT NOT NULL,             -- 사용자별 salt(hex)
  pw_iter    INTEGER NOT NULL DEFAULT 50000,
  nickname   TEXT NOT NULL,             -- 광장에서 보이는 이름 (2~12자)
  created_at TEXT NOT NULL              -- ISO 시각
);

CREATE TABLE IF NOT EXISTS sessions (
  token      TEXT PRIMARY KEY,          -- 로그인 토큰(hex)
  handle     TEXT NOT NULL,
  expires_at TEXT NOT NULL,             -- ISO 시각
  created_at TEXT NOT NULL,
  FOREIGN KEY (handle) REFERENCES users(handle)
);

CREATE INDEX IF NOT EXISTS idx_sessions_handle ON sessions(handle);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
