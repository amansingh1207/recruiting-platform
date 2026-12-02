"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Avatar } from "../_components/Avatar";
import { Button } from "../_components/Button";
import { ErrorState, Skeleton } from "../_components/Feedback";
import { errorMessage } from "../_lib/api";
import {
  candidateLoginPath,
  clearCandidateSession,
  fetchCandidateProfile,
  type CandidateProfile,
} from "../_lib/candidateSession";
import styles from "./CandidateHome.module.css";

type View =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; profile: CandidateProfile };

// The candidate's landing page after signing in: who is signed in, and a way
// to sign out. Without a valid candidate session it goes to the sign-in page.
export function CandidateHome() {
  const [view, setView] = useState<View>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setView({ kind: "loading" });

    fetchCandidateProfile(controller.signal)
      .then((profile) => {
        if (controller.signal.aborted) return;
        if (!profile) {
          window.location.replace(candidateLoginPath());
          return;
        }
        setView({ kind: "ready", profile });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setView({ kind: "error", message: errorMessage(error) });
      });

    return () => controller.abort();
  }, [attempt]);

  function signOut() {
    clearCandidateSession();
    window.location.replace(candidateLoginPath());
  }

  return (
    <section className={styles.card} aria-labelledby="candidate-home-title">
      {view.kind === "loading" ? <Skeleton rows={2} variant="block" label="Loading your account" /> : null}

      {view.kind === "error" ? (
        <>
          <h1 id="candidate-home-title" className={styles.title}>
            Your account
          </h1>
          <ErrorState
            title="Couldn't load your account"
            message={view.message}
            onRetry={() => setAttempt((value) => value + 1)}
          />
        </>
      ) : null}

      {view.kind === "ready" ? (
        <>
          <div className={styles.identity}>
            <Avatar name={view.profile.name} size={52} />
            <div className={styles.heading}>
              <h1 id="candidate-home-title" className={styles.title} title={view.profile.name}>
                Hi, {view.profile.name}
              </h1>
              <p className={styles.email} title={view.profile.email}>
                {view.profile.email}
              </p>
            </div>
          </div>
          <p className={styles.body}>
            You&apos;re signed in to your candidate account. When you apply to a job, your name and
            email are filled in for you.
          </p>
          <div className={styles.actions}>
            <Link href="/candidate/jobs" className={styles.jobsLink}>
              Browse open jobs
            </Link>
            <Button variant="secondary" onClick={signOut}>
              Sign out
            </Button>
          </div>
        </>
      ) : null}
    </section>
  );
}
