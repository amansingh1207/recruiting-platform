// Public surface of the ranking module. Other code imports only this file.
import { createHash } from "node:crypto";
import { rankByCosine } from "./cosine";
import { groqApiKey, rankByLlm } from "./llm";
import type { RankedApplicant, RankingApplicant, RankingJob } from "./types";

export type { RankedApplicant, RankingApplicant, RankingJob, RankingMethod } from "./types";

// LLM rankings are reused for a while, so reloading a page does not spend the
// free tier's daily limit. The key covers the job, every applicant and their
// resume, so a new applicant or an edited resume is ranked again at once.
const CACHE_TTL_MS = 10 * 60 * 1000;
const CACHE_MAX = 200;
const cache = new Map<string, { expires: number; ranked: RankedApplicant[] }>();

function cacheKey(job: RankingJob, applicants: RankingApplicant[], topN: number): string {
  const hash = createHash("sha256");
  hash.update(JSON.stringify([job.id, job.title, job.description, topN]));
  for (const a of applicants) {
    hash.update(JSON.stringify([a.application_id, a.candidate_id, a.name, a.resume_text]));
  }
  return hash.digest("hex");
}

export function clearRankingCache(): void {
  cache.clear();
}

// Ranks a job's applicants, best first, and returns at most topN of them.
// Each comes with a score from 0 to 1 and a sentence quoted from their own
// resume. Uses the LLM when GROQ_KEY is set; with no key, or when the LLM
// call fails for any reason (timeout, error, rate limit, bad reply), it
// ranks by cosine similarity instead, so the page always gets a ranking.
export async function rankApplicants(
  job: RankingJob,
  applicants: RankingApplicant[],
  topN: number,
): Promise<RankedApplicant[]> {
  const apiKey = groqApiKey();
  if (!apiKey) return rankByCosine(job, applicants, topN);

  const key = cacheKey(job, applicants, topN);
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.ranked;

  try {
    const ranked = await rankByLlm(job, applicants, topN, apiKey);
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value!);
    cache.set(key, { expires: Date.now() + CACHE_TTL_MS, ranked });
    return ranked;
  } catch (error) {
    // Only the reason is logged, never resume text.
    console.warn(`ranking: LLM ranking failed, using cosine: ${(error as Error).message}`);
    return rankByCosine(job, applicants, topN);
  }
}
