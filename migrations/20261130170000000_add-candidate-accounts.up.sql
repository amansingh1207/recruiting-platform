-- Candidate accounts: people who sign up to apply for jobs. A candidate belongs
-- to no company, so these rows live apart from users (whose company_id is
-- NOT NULL). Emails are stored lowercased, so uniqueness ignores case.
CREATE TABLE candidate_accounts (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name           text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200),
  email          text NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash  text NOT NULL,
  created_at     timestamptz NOT NULL DEFAULT now()
);
