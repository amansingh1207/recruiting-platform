/** The six application stages, in pipeline order. */
export const STAGES = ["applied", "screening", "interview", "offer", "hired", "rejected"] as const;

export type Stage = (typeof STAGES)[number];

export const STAGE_LABELS: Record<Stage, string> = {
  applied: "Applied",
  screening: "Screening",
  interview: "Interview",
  offer: "Offer",
  hired: "Hired",
  rejected: "Rejected",
};

/** One application as GET /api/applications?job_id= returns it. */
export interface BoardApplication {
  id: string;
  candidate_id: string;
  candidate_name: string;
  candidate_email: string;
  job_id: string;
  stage: Stage;
  created_at: string;
  updated_at: string;
}
