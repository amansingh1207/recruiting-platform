import type { Metadata } from "next";
import { Suspense } from "react";
import { JobsView } from "./JobsView";

export const metadata: Metadata = {
  title: "Jobs",
};

export default function JobsPage() {
  // JobsView reads the status filter and page from the URL, which needs a
  // Suspense boundary so the route can still be prerendered.
  return (
    <Suspense fallback={null}>
      <JobsView />
    </Suspense>
  );
}
