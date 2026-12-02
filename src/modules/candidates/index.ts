// Public surface of the candidates module. Other code imports only this file.
// It reads interviews only through the scheduling module's index.ts.
export { createCandidate, getCandidate, listCandidates, searchCandidates, validateNewCandidate } from "./candidates";
export type { Candidate, CandidateSummary, NewCandidate } from "./candidates";
export { addTag, candidateExistsForCompany, isCandidateId, listTags, removeTag } from "./tags";
export {
  applyToJob,
  getApplicationDetail,
  getJobApplicants,
  listApplications,
  updateApplicationStage,
} from "./applications";
export type {
  Application,
  ApplicationDetail,
  ApplicationListItem,
  ApplicationListOptions,
  ApplyToJobResult,
  JobApplicants,
} from "./applications";
export { createNote } from "./notes";
export type { Note } from "./notes";
export {
  authenticateCandidate,
  createCandidateAccount,
  getCandidateAccount,
  MIN_PASSWORD_LENGTH,
  validateNewCandidateAccount,
} from "./accounts";
export type { CandidateAccount, NewCandidateAccount } from "./accounts";
