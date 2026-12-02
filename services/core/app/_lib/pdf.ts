import { extractText } from "unpdf";

// A resume is text, not a scan of a magazine: 4 MB leaves room for fonts and
// images while staying under Vercel's 4.5 MB request-body limit (multipart
// overhead included). The check runs before the bytes are read.
export const MAX_RESUME_BYTES = 4 * 1024 * 1024;

// A problem with the uploaded file that the candidate can fix. The message is
// safe to show as-is; the apply route never surfaces a parser error.
export class ResumeFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ResumeFileError";
  }
}

const PDF_MAGIC = "%PDF-";

function hasPdfHeader(bytes: Uint8Array): boolean {
  // The header must appear near the start; a few PDF writers put junk before
  // it, so look through the first 1 KB rather than only the first five bytes.
  const head = new TextDecoder("latin1").decode(bytes.subarray(0, 1024));
  return head.includes(PDF_MAGIC);
}

/**
 * Extracts the selectable text from a PDF resume. Throws ResumeFileError with
 * copy the form can show for a file that is too large, not a PDF, damaged, or
 * a scan with no text layer. Any other failure is also a ResumeFileError, so a
 * raw PDF.js error never reaches the browser.
 */
export async function extractResumeText(bytes: Uint8Array): Promise<string> {
  if (bytes.byteLength > MAX_RESUME_BYTES) {
    throw new ResumeFileError("That file is too large. Upload a PDF under 4 MB.");
  }
  if (!hasPdfHeader(bytes)) {
    throw new ResumeFileError("That file isn't a PDF. Upload your resume as a PDF.");
  }

  let text: string;
  try {
    const result = await extractText(bytes, { mergePages: true });
    text = Array.isArray(result.text) ? result.text.join("\n") : result.text;
  } catch {
    throw new ResumeFileError("We couldn't read that PDF. It may be damaged — try another file.");
  }

  const cleaned = text.trim();
  if (!cleaned) {
    throw new ResumeFileError(
      "That PDF has no selectable text. If it's a scan, upload a PDF saved from the original document.",
    );
  }
  return cleaned;
}
