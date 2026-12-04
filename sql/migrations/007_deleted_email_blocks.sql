CREATE TABLE IF NOT EXISTS deleted_email_blocks (
  email TEXT PRIMARY KEY,
  deleted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  blocked_until TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS deleted_email_blocks_blocked_until_idx
  ON deleted_email_blocks (blocked_until);