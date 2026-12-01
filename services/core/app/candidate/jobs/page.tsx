import type { Metadata } from "next";
import styles from "./OpenJobs.module.css";
import { OpenJobsView } from "./OpenJobsView";

export const metadata: Metadata = {
  title: "Open jobs",
};

export default function OpenJobsPage() {
  return (
    <main className={styles.page}>
      <OpenJobsView />
    </main>
  );
}
