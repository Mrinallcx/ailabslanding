-- Repair: 002 may have been marked applied without columns (bad DATABASE_URL at migrate time)
ALTER TABLE accounts
  ADD COLUMN IF NOT EXISTS password_hash TEXT,
  ADD COLUMN IF NOT EXISTS google_id TEXT,
  ADD COLUMN IF NOT EXISTS image_url TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS accounts_google_id_key ON accounts (google_id)
  WHERE google_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS accounts_google_id_idx ON accounts (google_id)
  WHERE google_id IS NOT NULL;