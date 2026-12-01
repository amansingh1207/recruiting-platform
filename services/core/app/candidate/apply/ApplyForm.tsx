"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "../../_components/Button";
import { Alert, ErrorState, Skeleton } from "../../_components/Feedback";
import { Field } from "../../_components/Field";
import { Icon } from "../../_components/icons";
import { ApiError, errorMessage } from "../../_lib/api";
import {
  candidateJson,
  candidateLoginPath,
  fetchCandidateProfile,
  type CandidateProfile,
} from "../../_lib/candidateSession";
import type { OpenJob } from "../jobs/OpenJobsView";
import styles from "./ApplyForm.module.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FILE_BYTES = 4 * 1024 * 1024;

type JobState =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "error"; message: string }
  | { kind: "ready"; job: OpenJob };

interface FieldErrors {
  name?: string;
  email?: string;
  file?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ApplyForm() {
  const searchParams = useSearchParams();
  const jobId = searchParams.get("job") ?? "";

  const [jobState, setJobState] = useState<JobState>({ kind: "loading" });
  const [jobAttempt, setJobAttempt] = useState(0);
  const [profile, setProfile] = useState<CandidateProfile | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [alert, setAlert] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!jobId) {
      setJobState({ kind: "missing" });
      return;
    }

    const controller = new AbortController();
    setJobState({ kind: "loading" });

    candidateJson<OpenJob>(`/public/jobs/${encodeURIComponent(jobId)}`, {
      signal: controller.signal,
    })
      .then((job) => {
        if (!controller.signal.aborted) setJobState({ kind: "ready", job });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        // A closed or unknown job is a 404: show the "isn't open" panel, not a
        // retry loop that can never succeed.
        setJobState(
          error instanceof ApiError && error.status === 404
            ? { kind: "missing" }
            : { kind: "error", message: errorMessage(error) },
        );
      });

    fetchCandidateProfile(controller.signal)
      .then((next) => {
        if (controller.signal.aborted || !next) return;
        setProfile(next);
        setName((current) => current || next.name);
        setEmail((current) => current || next.email);
      })
      .catch(() => {
        // Pre-fill is a convenience: a failed profile load leaves the blank
        // fields, and the server still accepts a plain name and email.
      });

    return () => controller.abort();
  }, [jobId, jobAttempt]);

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.files?.[0] ?? null;
    setFile(next);
    if (next) setErrors((current) => ({ ...current, file: undefined }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (jobState.kind !== "ready") return;

    const nextErrors: FieldErrors = {};
    if (!name.trim()) nextErrors.name = "Enter your full name.";
    if (!email.trim()) nextErrors.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!file) nextErrors.file = "Attach your resume as a PDF.";
    else if (file.size > MAX_FILE_BYTES) nextErrors.file = "Choose a PDF under 4 MB.";
    else if (!file.name.toLowerCase().endsWith(".pdf")) {
      nextErrors.file = "Choose a PDF file. Other file types can't be read.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const body = new FormData();
    body.set("job_id", jobState.job.id);
    body.set("name", name.trim());
    body.set("email", email.trim());
    if (file) body.set("resume", file);

    setSubmitting(true);
    setAlert(null);
    try {
      await candidateJson<unknown>("/public/apply", { method: "POST", body });
      setSent(true);
    } catch (error) {
      setAlert(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  const next = `/candidate/apply?job=${encodeURIComponent(jobId)}`;

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <Link href="/candidate/jobs" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">
            R
          </span>
          <span className={styles.wordmark}>Recruiting</span>
        </Link>
        <Link href="/candidate/jobs" className={styles.back}>
          <Icon name="chevron-left" size={14} />
          All open jobs
        </Link>
      </header>

      {jobState.kind === "loading" ? (
        <div className={styles.card}>
          <Skeleton rows={3} variant="block" label="Loading the job" />
        </div>
      ) : null}

      {jobState.kind === "missing" ? (
        <div className={styles.card}>
          <h1 className={styles.title}>This job isn&apos;t open</h1>
          <p className={styles.lead}>
            It may have closed since the link was shared. Browse the open jobs to find another
            role.
          </p>
          <Link href="/candidate/jobs" className={styles.primaryLink}>
            See open jobs
          </Link>
        </div>
      ) : null}

      {jobState.kind === "error" ? (
        <div className={styles.card}>
          <ErrorState
            title="Couldn't load this job"
            message={jobState.message}
            onRetry={() => setJobAttempt((value) => value + 1)}
          />
        </div>
      ) : null}

      {jobState.kind === "ready" && sent ? (
        <div className={styles.card} role="status">
          <span className={styles.successIcon} aria-hidden="true">
            <Icon name="check" size={18} />
          </span>
          <h1 className={styles.title}>Application sent</h1>
          <p className={styles.lead}>
            Your application for <strong>{jobState.job.title}</strong> at{" "}
            {jobState.job.company_name} is with their recruiting team. They&apos;ll see your
            resume text and can move you through their stages.
          </p>
          <div className={styles.actions}>
            <Link href="/candidate/jobs" className={styles.primaryLink}>
              Browse more jobs
            </Link>
            {profile ? (
              <Link href="/candidate" className={styles.secondaryLink}>
                Your account
              </Link>
            ) : (
              <Link href={candidateLoginPath(next)} className={styles.secondaryLink}>
                Sign in to track it
              </Link>
            )}
          </div>
        </div>
      ) : null}

      {jobState.kind === "ready" && !sent ? (
        <div className={styles.card}>
          <div className={styles.job}>
            <p className={styles.company}>{jobState.job.company_name}</p>
            <h1 className={styles.title}>{jobState.job.title}</h1>
            {jobState.job.description.trim() ? (
              <p className={styles.description}>{jobState.job.description}</p>
            ) : null}
          </div>

          <div className={styles.note}>
            {profile ? (
              <p>
                Applying as <strong>{profile.name}</strong> ({profile.email}). You can edit the
                fields below.
              </p>
            ) : (
              <p>
                <Link href={candidateLoginPath(next)} className={styles.inlineLink}>
                  Sign in
                </Link>{" "}
                to have your name and email filled in for you.
              </p>
            )}
          </div>

          <form className={styles.form} onSubmit={onSubmit} noValidate>
            {alert ? (
              <Alert title="We couldn't send your application">{alert}</Alert>
            ) : null}

            <Field
              label="Full name"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              error={errors.name}
            />
            <Field
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={errors.email}
            />

            <div className={styles.fileField}>
              <label className={styles.fileLabel} htmlFor="resume">
                Resume
              </label>
              <input
                id="resume"
                name="resume"
                type="file"
                accept=".pdf,application/pdf"
                onChange={onFileChange}
                className={styles.fileInput}
                aria-invalid={errors.file ? true : undefined}
                aria-describedby={errors.file ? "resume-error" : "resume-hint"}
              />
              {errors.file ? (
                <p className={styles.fileError} id="resume-error">
                  <Icon name="alert-triangle" size={12} />
                  {errors.file}
                </p>
              ) : (
                <p className={styles.hint} id="resume-hint">
                  {file
                    ? `${file.name} · ${formatBytes(file.size)}`
                    : "PDF only, up to 4 MB. We read the text so the recruiter can rank it."}
                </p>
              )}
            </div>

            <Button type="submit" variant="primary" loading={submitting}>
              Send application
            </Button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
