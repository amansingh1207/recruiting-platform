import type { Metadata } from "next";
import { SignInCard } from "../_components/SignInCard";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <main className={styles.page}>
      <SignInCard />
    </main>
  );
}
