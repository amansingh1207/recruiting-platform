"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "../../_components/AppShell";
import { Avatar } from "../../_components/Avatar";
import { Badge } from "../../_components/Badge";
import { EmptyState, ErrorState, Skeleton } from "../../_components/Feedback";
import { Panel } from "../../_components/Panel";
import { ToastStack, useToasts } from "../../_components/Toast";
import { ApiError, apiJson, errorMessage } from "../../_lib/api";
import { formatDate, relativeTime } from "../../_lib/format";
import { readToken } from "../../_lib/session";
import type { Stage } from "../../jobs/[id]/applications/stages";
import styles from "./ApplicationDetailView.module.css";
import { Notes, type Note } from "./Notes";

// The fields of GET /api/applications/{id} this page shows.
interface ApplicationDetail {
  id: string;
  stage: Stage;
  created_at: string;
  updated_at: string;
  candidate: { id: string; name: string; email: string };
  job: { id: string; title: string };
  /** Newest first. */
  notes: Note[];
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
  const { toasts, show, dismiss } = useToasts();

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
        {/* The heading is always on screen: "Application" until the name is known. */}
        <header className={styles.header}>
          <div className={styles.identity}>
            {application ? <Avatar name={application.candidate.name} size={52} /> : null}
            <div className={styles.heading}>
              <h1 className={styles.title} title={application?.candidate.name}>
                {application ? application.candidate.name : "Application"}
              </h1>
              {application ? (
                <p className={styles.email} title={application.candidate.email}>
                  {application.candidate.email}
                </p>
              ) : null}
            </div>
          </div>
          {application ? (
            <Link className={styles.backLink} href={boardHref}>
              Back to board
            </Link>
          ) : null}
        </header>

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
            <div className={styles.grid}>
              <div className={styles.main}>
                <Notes
                  key={application.id}
                  applicationId={application.id}
                  initialNotes={application.notes}
                  onToast={show}
                />
              </div>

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
      <ToastStack toasts={toasts} onDismiss={dismiss} />
    </AppShell>
  );
}
