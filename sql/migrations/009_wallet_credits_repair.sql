ALTER TABLE accounts ADD COLUMN IF NOT EXISTS wallet_address TEXT;
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS wallet_verified_at TIMESTAMPTZ;
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS wallet_verify_nonce TEXT;
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS wallet_verify_nonce_expires_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS accounts_wallet_address_idx
  ON accounts (wallet_address)
  WHERE wallet_address IS NOT NULL;

CREATE TABLE IF NOT EXISTS account_credits (
  account_id UUID PRIMARY KEY REFERENCES accounts (id) ON DELETE CASCADE,
  balance BIGINT NOT NULL DEFAULT 0,
  plan_tier TEXT NOT NULL DEFAULT 'none',
  welcome_granted BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS credit_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES accounts (id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL,
  credits_added BIGINT NOT NULL,
  lcx_amount TEXT NOT NULL,
  tx_hash TEXT NOT NULL UNIQUE,
  chain_id INTEGER NOT NULL,
  wallet_address TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS credit_purchases_account_id_idx ON credit_purchases (account_id);