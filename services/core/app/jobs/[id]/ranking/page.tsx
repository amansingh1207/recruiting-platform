import type { Metadata } from "next";
import { RankingView } from "./RankingView";

export const metadata: Metadata = {
  title: "Top applicants",
};

export default function JobRankingPage() {
  return <RankingView />;
}
