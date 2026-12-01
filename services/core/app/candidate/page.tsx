import type { Metadata } from "next";
import styles from "../login/page.module.css";
import { CandidateHome } from "./CandidateHome";

export const metadata: Metadata = {
  title: "Your candidate account",
};

export default function CandidateHomePage() {
  return (
    <main className={styles.page}>
      <CandidateHome />
    </main>
  );
}
