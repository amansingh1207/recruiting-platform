import type { Metadata } from "next";
import { ApplicationDetailView } from "./ApplicationDetailView";

export const metadata: Metadata = {
  title: "Application",
};

export default function ApplicationDetailPage() {
  return <ApplicationDetailView />;
}
