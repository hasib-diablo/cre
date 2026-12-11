CREATE TABLE IF NOT EXISTS credit_users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  credits INTEGER NOT NULL DEFAULT 0 CHECK (credits >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Reward ledger is reserved for a provider with explicitly permitted incentivized activity
-- and a verified server-to-server callback. Do not award credits from browser redirects.
CREATE TABLE IF NOT EXISTS credit_transactions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES credit_users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  event_key TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

 
-- Globally unique, never-reissued IDs created by the authenticated TCP website.
CREATE TABLE IF NOT EXISTS credit_claim_ids (
  claim_id VARCHAR(64) PRIMARY KEY,
  tcp_user_id BIGINT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'ISSUED' CHECK (status IN ('ISSUED', 'USED', 'EXPIRED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  used_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS credit_claim_ids_tcp_user_idx ON credit_claim_ids (tcp_user_id);
