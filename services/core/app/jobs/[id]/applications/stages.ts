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

/** How the board moves a card: the page owns the request, cards only ask. */
export interface MoveHandlers {
  /** Applications whose PATCH is in flight. */
  movingIds: ReadonlySet<string>;
  /** The card that just moved, whose Move button takes focus in its new column. */
  focusId: string | null;
  onMove: (application: BoardApplication, stage: Stage) => void;
}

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
