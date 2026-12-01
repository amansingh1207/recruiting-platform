// Shapes shared by every ranking method (contract C1 in issue #92).

export interface RankingJob {
  id: string;
  title: string;
  description: string | null;
}

export interface RankingApplicant {
  application_id: string;
  candidate_id: string;
  name: string;
  // Always read from candidates.resume_text; a candidate may have none yet.
  resume_text: string | null;
}

export type RankingMethod = "llm" | "cosine";

export interface RankedApplicant {
  application_id: string;
  candidate_id: string;
  name: string;
  // 0 to 1, higher is a better match for the job.
  score: number;
  // A sentence copied word for word from the applicant's resume_text, or ""
  // when the resume is empty.
  reason: string;
  method: RankingMethod;
}
