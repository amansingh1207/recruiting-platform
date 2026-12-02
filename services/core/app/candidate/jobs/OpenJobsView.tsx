"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { EmptyState, ErrorState, Skeleton } from "../../_components/Feedback";
import { Icon } from "../../_components/icons";
import { errorMessage } from "../../_lib/api";
import {
  CANDIDATE_HOME_PATH,
  candidateJson,
  candidateLoginPath,
  fetchCandidateProfile,
  type CandidateProfile,
} from "../../_lib/candidateSession";
import { formatDate } from "../../_lib/format";
import styles from "./OpenJobs.module.css";

// One row of GET /public/jobs.
export interface OpenJob {
  id: string;
  title: string;
  description: string;
  status: "open";
  headcount: number;
  company_name: string;
  created_at: string;
}

type LoadState =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; jobs: OpenJob[] };

export function OpenJobsView() {
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ kind: "loading" });

    candidateJson<OpenJob[]>("/public/jobs?limit=200", { signal: controller.signal })
      .then((jobs) => {
        if (!controller.signal.aborted) setState({ kind: "ready", jobs });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setState({ kind: "error", message: errorMessage(error) });
      });

    // The account is a bonus on this page: if the profile cannot load, the
    // jobs still render and the visitor sees the sign-in links.
    fetchCandidateProfile(controller.signal)
      .then((next) => {
        if (!controller.signal.aborted) setProfile(next);
      })
      .catch(() => {
        if (!controller.signal.aborted) setProfile(null);
      });

    return () => controller.abort();
  }, [attempt]);

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <Link href="/candidate/jobs" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">
            R
          </span>
          <span className={styles.wordmark}>Recruiting</span>
        </Link>
        <nav className={styles.account} aria-label="Candidate account">
          {profile ? (
            <Link href={CANDIDATE_HOME_PATH} className={styles.accountLink}>
              Hi, {profile.name.split(" ")[0]}
            </Link>
          ) : (
            <>
              <Link
                href={candidateLoginPath("/candidate/jobs")}
                className={styles.accountLink}
              >
                Sign in
              </Link>
              <Link href="/candidate/signup" className={styles.accountCta}>
                Create account
              </Link>
            </>
          )}
        </nav>
      </header>

      <div className={styles.intro}>
        <p className={styles.eyebrow}>
          <Icon name="briefcase" size={14} />
          Open roles
        </p>
        <h1 className={styles.title}>Find your next role</h1>
        <p className={styles.lead}>
          Pick a job and apply with your resume as a PDF. Sign in first and your name and email
          are filled in for you.
        </p>
      </div>

      {state.kind === "error" ? (
        <ErrorState
          title="Couldn't load open jobs"
          message={state.message}
          onRetry={() => setAttempt((value) => value + 1)}
        />
      ) : null}

      {state.kind === "loading" ? (
        <div className={styles.list} role="status" aria-live="polite">
          <span className={styles.srOnly}>Loading open jobs</span>
          <Skeleton rows={3} variant="card" />
        </div>
      ) : null}

      {state.kind === "ready" && state.jobs.length === 0 ? (
        <div className={styles.emptyCard}>
          <EmptyState
            icon="briefcase"
            title="No open jobs right now"
            description="Check back soon. New roles appear here as soon as a company opens them."
          />
        </div>
      ) : null}

      {state.kind === "ready" && state.jobs.length > 0 ? (
        <ul className={styles.list}>
          {state.jobs.map((job) => (
            <li key={job.id}>
              <article className={styles.card}>
                <div className={styles.cardBody}>
                  <p className={styles.company}>{job.company_name}</p>
                  <h2 className={styles.jobTitle}>{job.title}</h2>
                  {job.description.trim() ? (
                    <p className={styles.description}>{job.description}</p>
                  ) : null}
                  <p className={styles.meta}>
                    {job.headcount === 1 ? "1 opening" : `${job.headcount} openings`}
                    <span aria-hidden="true"> · </span>
                    Posted {formatDate(job.created_at)}
                  </p>
                </div>
                <Link
                  href={`/candidate/apply?job=${job.id}`}
                  className={styles.apply}
                  aria-label={`Apply for ${job.title} at ${job.company_name}`}
                >
                  Apply
                  <Icon name="chevron-right" size={14} />
                </Link>
              </article>
            </li>
          ))}
        </ul>
      ) : null}

      <footer className={styles.footer}>
        {profile ? (
          <Link href={CANDIDATE_HOME_PATH} className={styles.footerLink}>
            Back to your account
          </Link>
        ) : (
          <Link href={candidateLoginPath("/candidate/jobs")} className={styles.footerLink}>
            Already applied before? Sign in
          </Link>
        )}
      </footer>
    </div>
  );
}
