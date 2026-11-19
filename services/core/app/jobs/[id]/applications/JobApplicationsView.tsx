"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "../../../_components/AppShell";
import { EmptyState, ErrorState } from "../../../_components/Feedback";
import { PageHeader } from "../../../_components/PageHeader";
import { ToastStack, useToasts } from "../../../_components/Toast";
import { apiJson, errorMessage } from "../../../_lib/api";
import { readToken } from "../../../_lib/session";
import { Board, BoardSkeleton } from "./Board";
import { STAGE_LABELS, type BoardApplication, type MoveHandlers, type Stage } from "./stages";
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

/** The fields of PATCH /api/applications/{id}'s answer the board uses. */
interface MovedApplication {
  id: string;
  stage: Stage;
  updated_at: string;
}

/**
 * Puts the application first in the list with its new stage, so it shows at
 * the top of its new column even when that column is collapsed.
 */
function moveToFront(
  applications: BoardApplication[],
  id: string,
  change: Partial<BoardApplication>,
): BoardApplication[] {
  const moved = applications.find((application) => application.id === id);
  if (!moved) return applications;
  return [{ ...moved, ...change }, ...applications.filter((application) => application.id !== id)];
}

/** Puts the application back at its old position with its old stage. */
function restore(applications: BoardApplication[], original: BoardApplication, index: number): BoardApplication[] {
  const rest = applications.filter((application) => application.id !== original.id);
  return [...rest.slice(0, index), original, ...rest.slice(index)];
}

export function JobApplicationsView() {
  const { id } = useParams<{ id: string }>();
  const [view, setView] = useState<View>({ kind: "loading" });
  const [movingIds, setMovingIds] = useState<ReadonlySet<string>>(new Set());
  const [focusId, setFocusId] = useState<string | null>(null);
  const { toasts, show, dismiss } = useToasts();

  const updateApplications = useCallback(
    (change: (applications: BoardApplication[]) => BoardApplication[]) => {
      setView((current) => (current.kind === "ready" ? { ...current, applications: change(current.applications) } : current));
    },
    [],
  );

  // The card moves at once; the PATCH confirms it. A failure puts the card back
  // where it was and shows the error. The API only finds the caller's own
  // company's applications, so another company's card can never move.
  const moveApplication = useCallback(
    async (application: BoardApplication, stage: Stage) => {
      if (view.kind !== "ready" || stage === application.stage) return;
      const index = view.applications.findIndex((item) => item.id === application.id);

      setMovingIds((current) => new Set(current).add(application.id));
      setFocusId(application.id);
      updateApplications((applications) => moveToFront(applications, application.id, { stage }));

      try {
        const moved = await apiJson<MovedApplication>(`/api/applications/${application.id}`, {
          method: "PATCH",
          body: JSON.stringify({ stage }),
        });
        updateApplications((applications) =>
          applications.map((item) =>
            item.id === moved.id ? { ...item, stage: moved.stage, updated_at: moved.updated_at } : item,
          ),
        );
        show("success", `Moved ${application.candidate_name} to ${STAGE_LABELS[moved.stage]}`);
      } catch (error) {
        updateApplications((applications) => restore(applications, application, index));
        show("danger", `Couldn't move ${application.candidate_name}. ${errorMessage(error)}`);
      } finally {
        setMovingIds((current) => {
          const next = new Set(current);
          next.delete(application.id);
          return next;
        });
      }
    },
    [view, updateApplications, show],
  );

  const move = useMemo<MoveHandlers>(
    () => ({ movingIds, focusId, onMove: (application, stage) => void moveApplication(application, stage) }),
    [movingIds, focusId, moveApplication],
  );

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
          <Board applications={view.applications} move={move} />
        ) : null}
      </div>
      <ToastStack toasts={toasts} onDismiss={dismiss} />
    </AppShell>
  );
}
