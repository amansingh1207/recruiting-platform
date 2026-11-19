import type { Metadata } from "next";
import { JobApplicationsView } from "./JobApplicationsView";

export const metadata: Metadata = {
  title: "Applications",
};

export default function JobApplicationsPage() {
  return <JobApplicationsView />;
}
