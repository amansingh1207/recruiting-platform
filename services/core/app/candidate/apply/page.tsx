import type { Metadata } from "next";
import { Suspense } from "react";
import { ApplyForm } from "./ApplyForm";
import styles from "./ApplyForm.module.css";

export const metadata: Metadata = {
  title: "Apply for a job",
};

export default function ApplyPage() {
  // ApplyForm reads the job id from the URL, which needs a Suspense boundary so
  // the route can still be prerendered.
  return (
    <main className={styles.page}>
      <Suspense fallback={null}>
        <ApplyForm />
      </Suspense>
    </main>
  );
}
