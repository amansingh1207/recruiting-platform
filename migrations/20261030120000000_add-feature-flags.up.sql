-- Feature flags: values the running system reads on every request, so a
-- change takes effect without a redeploy.
CREATE TABLE feature_flags (
  name       text PRIMARY KEY,
  enabled    boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (char_length(name) BETWEEN 1 AND 100)
);

-- Inserted here rather than in db/seed.ts, so production has a flag too.
INSERT INTO feature_flags (name, enabled) VALUES ('maintenance_banner', false);
