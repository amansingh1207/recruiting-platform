import type { RankedApplicant, RankingApplicant, RankingJob } from "./types";

// Ranking without an LLM: TF-IDF vectors of the job (title + description)
// and of each resume, compared by cosine similarity. It is deterministic, has
// no network calls, and is the fallback whenever the LLM ranking fails.

// Common English words that say nothing about a candidate's fit.
const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "been", "but", "by", "can", "for", "from",
  "has", "have", "he", "her", "his", "i", "in", "into", "is", "it", "its", "me", "my",
  "of", "on", "or", "our", "she", "that", "the", "their", "them", "they", "this", "to",
  "us", "was", "we", "were", "will", "with", "you", "your",
]);

// Letters and digits, keeping "+", "#" and "." inside a word so "c++", "c#"
// and "node.js" stay one term.
const TOKEN_RE = /[\p{L}\p{N}]+(?:[+#]+|\.[\p{L}\p{N}]+)*/gu;

export function tokenize(text: string): string[] {
  const tokens = text.toLowerCase().match(TOKEN_RE) ?? [];
  return tokens.filter((token) => !STOP_WORDS.has(token));
}

type Vector = Map<string, number>;

function termCounts(tokens: string[]): Vector {
  const counts: Vector = new Map();
  for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
  return counts;
}

// Smoothed IDF over the job and all resumes, so a word every document shares
// counts less than a word only a few resumes have, but never drops to zero.
function inverseDocumentFrequency(documents: Vector[]): Map<string, number> {
  const documentFrequency = new Map<string, number>();
  for (const document of documents) {
    for (const term of document.keys()) {
      documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1);
    }
  }
  const idf = new Map<string, number>();
  for (const [term, frequency] of documentFrequency) {
    idf.set(term, Math.log((1 + documents.length) / (1 + frequency)) + 1);
  }
  return idf;
}

function weigh(counts: Vector, idf: Map<string, number>): Vector {
  const weights: Vector = new Map();
  for (const [term, count] of counts) weights.set(term, count * (idf.get(term) ?? 1));
  return weights;
}

// Weights are never negative, so the result is between 0 and 1.
export function cosineSimilarity(a: Vector, b: Vector): number {
  let dot = 0;
  for (const [term, weight] of a) dot += weight * (b.get(term) ?? 0);
  if (dot === 0) return 0;
  const norm = (v: Vector) => Math.sqrt([...v.values()].reduce((sum, w) => sum + w * w, 0));
  return Math.min(1, dot / (norm(a) * norm(b)));
}

// Splits on line breaks and on ". ", "! ", "? ". Each piece is an exact,
// trimmed substring of the text, so it can be quoted word for word.
export function splitSentences(text: string): string[] {
  return text
    .split(/\r?\n|(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => tokenize(sentence).length > 0);
}

// The resume sentence closest to the job; the first sentence when none of
// them shares a word with it; "" for an empty resume.
function bestSentence(sentences: string[], job: Vector, idf: Map<string, number>): string {
  let best = sentences[0] ?? "";
  let bestScore = 0;
  for (const sentence of sentences) {
    const score = cosineSimilarity(weigh(termCounts(tokenize(sentence)), idf), job);
    if (score > bestScore) {
      best = sentence;
      bestScore = score;
    }
  }
  return best;
}

export function normalizeTopN(topN: number): number {
  return Number.isFinite(topN) ? Math.max(0, Math.floor(topN)) : 0;
}

export function rankByCosine(
  job: RankingJob,
  applicants: RankingApplicant[],
  topN: number,
): RankedApplicant[] {
  const jobCounts = termCounts(tokenize(`${job.title}\n${job.description ?? ""}`));
  const resumes = applicants.map((applicant) => applicant.resume_text ?? "");
  const resumeCounts = resumes.map((resume) => termCounts(tokenize(resume)));
  const idf = inverseDocumentFrequency([jobCounts, ...resumeCounts]);
  const jobVector = weigh(jobCounts, idf);

  const ranked = applicants.map((applicant, i): RankedApplicant => ({
    application_id: applicant.application_id,
    candidate_id: applicant.candidate_id,
    name: applicant.name,
    score: Number(cosineSimilarity(weigh(resumeCounts[i]!, idf), jobVector).toFixed(4)),
    reason: bestSentence(splitSentences(resumes[i]!), jobVector, idf),
    method: "cosine",
  }));

  // Best first; ties keep a stable, repeatable order.
  ranked.sort(
    (a, b) =>
      b.score - a.score ||
      a.name.localeCompare(b.name) ||
      a.application_id.localeCompare(b.application_id),
  );
  return ranked.slice(0, normalizeTopN(topN));
}
