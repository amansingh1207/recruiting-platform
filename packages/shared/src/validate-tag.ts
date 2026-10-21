// Validates a client-supplied candidate tag (Milestone 1, Task 3). Returns
// either the trimmed tag ready to store, or the values the caller needs to
// answer a 400 in the API's standard error shape.
export type TagValidation =
  | { ok: true; tag: string }
  | { ok: false; code: "VALIDATION"; message: string };

const MAX_TAG_LENGTH = 30;

export function validateTag(input: unknown): TagValidation {
  if (typeof input !== "string") {
    return { ok: false, code: "VALIDATION", message: "tag is required" };
  }
  const tag = input.trim();
  if (tag.length === 0) {
    return { ok: false, code: "VALIDATION", message: "tag is required" };
  }
  if (tag.length > MAX_TAG_LENGTH) {
    return { ok: false, code: "VALIDATION", message: "tag must be at most 30 characters" };
  }
  return { ok: true, tag };
}
