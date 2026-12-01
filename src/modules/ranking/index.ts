// Public surface of the ranking module. Other code imports only this file.
import { rankByCosine } from "./cosine";
import type { RankedApplicant, RankingApplicant, RankingJob } from "./types";

export type { RankedApplicant, RankingApplicant, RankingJob, RankingMethod } from "./types";

// Ranks a job's applicants, best first, and returns at most topN of them.
// Each comes with a score from 0 to 1 and a sentence quoted from their own
// resume. Async so the LLM ranking can replace the body without changing
// callers; for now it ranks by cosine similarity only.
export async function rankApplicants(
  job: RankingJob,
  applicants: RankingApplicant[],
  topN: number,
): Promise<RankedApplicant[]> {
  return rankByCosine(job, applicants, topN);
}
