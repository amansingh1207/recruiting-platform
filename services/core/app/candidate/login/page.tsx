import type { Metadata } from "next";
import { CandidateAuthCard } from "../../_components/CandidateAuthCard";
import styles from "../../login/page.module.css";

export const metadata: Metadata = {
  title: "Candidate sign in",
};

export default function CandidateLoginPage() {
  return (
    <main className={styles.page}>
      <CandidateAuthCard mode="login" />
    </main>
  );
}
