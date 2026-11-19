"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "../../../_components/AppShell";
import { EmptyState, ErrorState } from "../../../_components/Feedback";
import { PageHeader } from "../../../_components/PageHeader";
import { apiJson, errorMessage } from "../../../_lib/api";
import { readToken } from "../../../_lib/session";
import { Board, BoardSkeleton } from "./Board";
import type { BoardApplication } from "./stages";
import styles from "./page.module.css";

interface Job {
  id: string;
  title: string;
  status: string;
}

type View =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "not-found" }
  | { kind: "ready"; job: Job; applications: BoardApplication[] };

// The API's largest page. A seeded job has about 200 applications, so the
// board keeps asking until a page comes back short.
const PAGE_SIZE = 200;
// Skeletons stay at least this long so a fast load does not flash.
const MIN_LOADING_MS = 300;

async function loadJobApplications(jobId: string): Promise<BoardApplication[]> {
  const all: BoardApplication[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const page = await apiJson<BoardApplication[]>(
      `/api/applications?job_id=${encodeURIComponent(jobId)}&limit=${PAGE_SIZE}&offset=${offset}`,
    );
    all.push(...page);
    if (page.length < PAGE_SIZE) return all;
  }
}

async function loadBoard(jobId: string): Promise<View> {
  // GET /api/jobs?limit=200 holds every job of the company, so a job that is
  // not in it does not exist or belongs to another company.
  const jobs = await apiJson<Job[]>("/api/jobs?limit=200");
  const job = jobs.find((candidate) => candidate.id === jobId);
  if (!job) return { kind: "not-found" };
  const applications = await loadJobApplications(jobId);
  return { kind: "ready", job, applications };
}

export function JobApplicationsView() {
  const { id } = useParams<{ id: string }>();
  const [view, setView] = useState<View>({ kind: "loading" });

  const load = useCallback(async () => {
    setView({ kind: "loading" });
    const started = Date.now();
    let next: View;
    try {
      next = await loadBoard(id);
    } catch (error) {
      next = { kind: "error", message: errorMessage(error) };
    }
    const wait = MIN_LOADING_MS - (Date.now() - started);
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    setView(next);
  }, [id]);

  useEffect(() => {
    // Signed out, AppShell is already redirecting to /login; asking the API
    // first would only add a 401.
    if (!readToken()) return;
    void load();
  }, [load]);

  const title = view.kind === "ready" ? view.job.title : "Applications";

  return (
    <AppShell breadcrumb={[{ label: "Jobs", href: "/jobs" }, { label: title }]}>
      <div className={styles.page}>
        {view.kind === "ready" ? (
          <PageHeader
            title={view.job.title}
            meta={`${view.applications.length} ${view.applications.length === 1 ? "application" : "applications"} by stage`}
          />
        ) : (
          <PageHeader title={title} />
        )}

        {view.kind === "loading" ? <BoardSkeleton /> : null}

        {view.kind === "error" ? (
          <ErrorState
            title="Couldn't load the applications"
            message={view.message}
            onRetry={() => void load()}
          />
        ) : null}

        {view.kind === "not-found" ? (
          <EmptyState
            icon="briefcase"
            title="Job not found"
            description="This job doesn't exist in your workspace. Go back to Jobs and open another one."
            action={
              <Link href="/jobs" className={styles.backLink}>
                Back to jobs
              </Link>
            }
          />
        ) : null}

        {view.kind === "ready" && view.applications.length === 0 ? (
          <EmptyState
            icon="inbox"
            title="No applications yet"
            description="Nobody has applied to this job. Applications appear here, grouped by stage, when they arrive."
          />
        ) : null}

        {view.kind === "ready" && view.applications.length > 0 ? (
          <Board applications={view.applications} />
        ) : null}
      </div>
    </AppShell>
  );
}
