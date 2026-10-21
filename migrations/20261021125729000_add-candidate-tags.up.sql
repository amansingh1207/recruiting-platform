-- Candidate tags: short labels attached to a candidate by recruiters.
CREATE TABLE candidate_tags (
  company_id   uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  candidate_id uuid NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  tag          text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (candidate_id, tag),
  CHECK (char_length(tag) BETWEEN 1 AND 30)
);

CREATE INDEX idx_candidate_tags_company ON candidate_tags(company_id);