"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "../../_components/AppShell";
import { Avatar } from "../../_components/Avatar";
import { Badge } from "../../_components/Badge";
import { EmptyState, ErrorState, Skeleton } from "../../_components/Feedback";
import { Panel } from "../../_components/Panel";
import { ApiError, apiJson, errorMessage } from "../../_lib/api";
import { formatDate, relativeTime } from "../../_lib/format";
import { readToken } from "../../_lib/session";
import styles from "./ApplicationDetailView.module.css";

type Stage = "applied" | "screening" | "interview" | "offer" | "hired" | "rejected";

// The fields of GET /api/applications/{id} this page shows. The answer also
// carries notes; they are shown by FE-10.
interface ApplicationDetail {
  id: string;
  stage: Stage;
  created_at: string;
  updated_at: string;
  candidate: { id: string; name: string; email: string };
  job: { id: string; title: string };
}

type View =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "not-found" }
  | { kind: "ready"; application: ApplicationDetail };

// Skeletons stay at least this long so a fast load does not flash.
const MIN_LOADING_MS = 300;

export function ApplicationDetailView() {
  const { id } = useParams<{ id: string }>();
  const [view, setView] = useState<View>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Signed out, AppShell is already redirecting to /login; asking the API
    // first would only add a 401.
    if (!readToken()) return;

    const controller = new AbortController();
    const started = Date.now();
    setView({ kind: "loading" });

    const settle = (next: View) => {
      const wait = Math.max(0, MIN_LOADING_MS - (Date.now() - started));
      window.setTimeout(() => {
        if (!controller.signal.aborted) setView(next);
      }, wait);
    };

    apiJson<ApplicationDetail>(`/api/applications/${encodeURIComponent(id)}`, {
      signal: controller.signal,
    })
      .then((application) => settle({ kind: "ready", application }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        // An unknown id and another company's application both answer 404.
        if (error instanceof ApiError && error.status === 404) {
          settle({ kind: "not-found" });
          return;
        }
        settle({ kind: "error", message: errorMessage(error) });
      });

    return () => controller.abort();
  }, [id, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  const application = view.kind === "ready" ? view.application : null;
  const boardHref = application ? `/jobs/${application.job.id}/applications` : "/jobs";

  const breadcrumb = application
    ? [
        { label: "Jobs", href: "/jobs" },
        { label: application.job.title, href: boardHref },
        { label: application.candidate.name },
      ]
    : [{ label: "Jobs", href: "/jobs" }, { label: "Application" }];

  return (
    <AppShell breadcrumb={breadcrumb}>
      <div className={styles.page}>
        {view.kind === "loading" ? (
          <Skeleton rows={3} variant="block" label="Loading application" />
        ) : null}

        {view.kind === "error" ? (
          <ErrorState title="Couldn't load the application" message={view.message} onRetry={retry} />
        ) : null}

        {view.kind === "not-found" ? (
          <EmptyState
            icon="briefcase"
            title="Application not found"
            description="This application doesn't exist in your workspace. Go back to Jobs and open another one."
            action={
              <Link className={styles.backLink} href="/jobs">
                Back to jobs
              </Link>
            }
          />
        ) : null}

        {application ? (
          <>
            <header className={styles.header}>
              <Avatar name={application.candidate.name} size={52} />
              <div className={styles.heading}>
                <h1 className={styles.title}>{application.candidate.name}</h1>
                <p className={styles.email} title={application.candidate.email}>
                  {application.candidate.email}
                </p>
              </div>
              <Link className={styles.backLink} href={boardHref}>
                Back to board
              </Link>
            </header>

            <div className={styles.grid}>
              <Panel title="Notes" className={styles.main}>
                {/* FE-10 (#67) replaces this with the notes list and composer. */}
                <p className={styles.placeholder}>Notes will appear here.</p>
              </Panel>

              <Panel title="Details" as="aside">
                <dl className={styles.facts}>
                  <div className={styles.wide}>
                    <dt>Job</dt>
                    <dd title={application.job.title}>{application.job.title}</dd>
                  </div>
                  <div>
                    <dt>Stage</dt>
                    <dd>
                      <Badge tone={application.stage} />
                    </dd>
                  </div>
                  <div>
                    <dt>Applied</dt>
                    <dd>{formatDate(application.created_at)}</dd>
                  </div>
                  <div className={styles.wide}>
                    <dt>Last updated</dt>
                    <dd title={formatDate(application.updated_at)}>{relativeTime(application.updated_at)}</dd>
                  </div>
                </dl>
              </Panel>
            </div>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
