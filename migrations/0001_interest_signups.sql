CREATE TABLE IF NOT EXISTS interest_signups (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  intent TEXT NOT NULL CHECK (intent IN ('wear', 'collaborate', 'follow')),
  feeling TEXT NOT NULL CHECK (feeling IN ('quiet', 'bold', 'tender')),
  movement TEXT NOT NULL CHECK (movement IN ('fold', 'drift', 'hold')),
  material TEXT NOT NULL CHECK (material IN ('cotton', 'metal', 'paper')),
  consented_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS interest_signups_intent_idx ON interest_signups (intent);
CREATE INDEX IF NOT EXISTS interest_signups_created_at_idx ON interest_signups (created_at);
