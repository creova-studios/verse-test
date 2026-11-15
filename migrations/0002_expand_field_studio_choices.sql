-- Rebuild the table so its CHECK constraints match the public Field Studio.
-- Legacy values remain valid so existing interest signals are preserved.
PRAGMA defer_foreign_keys = on;

CREATE TABLE interest_signups_next (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  intent TEXT NOT NULL CHECK (intent IN ('wear', 'collaborate', 'follow')),
  feeling TEXT NOT NULL CHECK (feeling IN ('relaxed', 'precise', 'fluid', 'quiet', 'bold', 'tender')),
  movement TEXT NOT NULL CHECK (movement IN ('open', 'sheltered', 'layered', 'fold', 'drift', 'hold')),
  material TEXT NOT NULL CHECK (material IN ('worn', 'folded', 'carried', 'cotton', 'metal', 'paper')),
  consented_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

INSERT INTO interest_signups_next (
  id, email, intent, feeling, movement, material, consented_at, created_at, updated_at
)
SELECT
  id, email, intent, feeling, movement, material, consented_at, created_at, updated_at
FROM interest_signups;

DROP TABLE interest_signups;
ALTER TABLE interest_signups_next RENAME TO interest_signups;

CREATE INDEX interest_signups_intent_idx ON interest_signups (intent);
CREATE INDEX interest_signups_created_at_idx ON interest_signups (created_at);

PRAGMA foreign_key_check;
