import type { Metadata } from "next";
import { CandidateAuthCard } from "../../_components/CandidateAuthCard";
import styles from "../../login/page.module.css";

export const metadata: Metadata = {
  title: "Create a candidate account",
};

export default function CandidateSignupPage() {
  return (
    <main className={styles.page}>
      <CandidateAuthCard mode="signup" />
    </main>
  );
}
