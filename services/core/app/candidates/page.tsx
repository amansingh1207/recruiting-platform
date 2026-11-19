import type { Metadata } from "next";
import { Suspense } from "react";
import { CandidatesView } from "./CandidatesView";

export const metadata: Metadata = {
  title: "Candidates",
};

export default function CandidatesPage() {
  // CandidatesView reads the search text and page from the URL, which needs a
  // Suspense boundary so the route can still be prerendered.
  return (
    <Suspense fallback={null}>
      <CandidatesView />
    </Suspense>
  );
}
