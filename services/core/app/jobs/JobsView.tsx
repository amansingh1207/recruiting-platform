"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "../_components/AppShell";
import { ErrorState } from "../_components/Feedback";
import { PageHeader } from "../_components/PageHeader";
import { Tabs, type TabItem } from "../_components/Tabs";
import { ApiError, apiJson } from "../_lib/api";
import { JobsTable, type Job } from "./JobsTable";
import styles from "./JobsView.module.css";

export type StatusFilter = "open" | "closed" | "all";

const PAGE_SIZE = 50;
// Design system §11.11: a skeleton stays at least 300ms so it never flashes.
const MIN_SKELETON_MS = 300;

const statusTabs: Array<TabItem<StatusFilter>> = [
  { value: "open", label: "Open" },
  { value: "closed", label: "Closed" },
  { value: "all", label: "All" },
];

type LoadState =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; jobs: Job[] };

function parseStatus(value: string | null): StatusFilter {
  return value === "closed" || value === "all" ? value : "open";
}

function parseOffset(value: string | null): number {
  const offset = Number(value);
  return Number.isInteger(offset) && offset > 0 ? offset : 0;
}

export function JobsView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const status = parseStatus(searchParams.get("status"));
  const offset = parseOffset(searchParams.get("offset"));

  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const started = Date.now();
    setState({ kind: "loading" });

    const query = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) });
    if (status !== "all") query.set("status", status);

    const settle = (next: LoadState) => {
      const wait = Math.max(0, MIN_SKELETON_MS - (Date.now() - started));
      window.setTimeout(() => {
        if (!controller.signal.aborted) setState(next);
      }, wait);
    };

    apiJson<Job[]>(`/api/jobs?${query.toString()}`, { signal: controller.signal })
      .then((jobs) => settle({ kind: "ready", jobs }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        // Network failures already carry friendly copy; server errors get the
        // design system's INTERNAL message rather than the raw API text.
        const message =
          error instanceof ApiError && error.status !== 0 && error.status < 500
            ? error.message
            : error instanceof ApiError && error.code === "NETWORK"
              ? error.message
              : "Something went wrong on our side. Try again.";
        settle({ kind: "error", message });
      });

    return () => controller.abort();
  }, [status, offset, attempt]);

  // Filter and page live in the URL, so refresh, Back and shared links keep them.
  const navigate = useCallback(
    (nextStatus: StatusFilter, nextOffset: number) => {
      const query = new URLSearchParams();
      if (nextStatus !== "open") query.set("status", nextStatus);
      if (nextOffset > 0) query.set("offset", String(nextOffset));
      const search = query.toString();
      router.push(search ? `${pathname}?${search}` : pathname);
    },
    [pathname, router],
  );

  return (
    <AppShell breadcrumb={[{ label: "Jobs" }]}>
      <div className={styles.page}>
        <PageHeader
          title="Jobs"
          meta="Your company's jobs. Open one to see its applications by stage."
        />

        <div className={styles.toolbar}>
          <Tabs
            items={statusTabs}
            value={status}
            onChange={(value) => navigate(value, 0)}
            label="Filter jobs by status"
          />
        </div>

        {state.kind === "error" ? (
          <ErrorState
            title="Couldn't load jobs"
            message={state.message}
            onRetry={() => setAttempt((value) => value + 1)}
          />
        ) : (
          <JobsTable
            status={status}
            offset={offset}
            limit={PAGE_SIZE}
            jobs={state.kind === "ready" ? state.jobs : null}
            onPage={(nextOffset) => navigate(status, nextOffset)}
          />
        )}
      </div>
    </AppShell>
  );
}
