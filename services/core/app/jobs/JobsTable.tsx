"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { Badge } from "../_components/Badge";
import { EmptyState, Skeleton } from "../_components/Feedback";
import { Pager } from "../_components/Pager";
import { PrimaryCell, Table, TableFooter, TBody, TD, TH, THead, TR } from "../_components/Table";
import { formatDate } from "../_lib/format";
import type { StatusFilter } from "./JobsView";
import styles from "./JobsTable.module.css";

// One row of GET /api/jobs.
export interface Job {
  id: string;
  title: string;
  description: string | null;
  status: "open" | "closed";
  headcount: number;
  created_at: string;
}

const COLUMNS = 4;

const emptyCopy: Record<StatusFilter, { title: string; description: string }> = {
  open: {
    title: "No open jobs",
    description: "Your company has no open jobs right now. Switch to Closed or All to see the rest.",
  },
  closed: {
    title: "No closed jobs yet",
    description: "No closed jobs yet. Switch to Open to see active jobs.",
  },
  all: {
    title: "No jobs yet",
    description: "Your company has no jobs yet. New jobs appear here as soon as they are created.",
  },
};

function boardHref(job: Job): string {
  return `/jobs/${job.id}/applications`;
}

export function JobsTable({
  status,
  offset,
  limit,
  jobs,
  onPage,
}: {
  status: StatusFilter;
  offset: number;
  limit: number;
  /** null while loading. */
  jobs: Job[] | null;
  onPage: (offset: number) => void;
}) {
  const router = useRouter();

  // The title is the real link for keyboard users; a click anywhere else on
  // the row is a convenience for pointer users (design system §11.6).
  function openRow(event: MouseEvent<HTMLTableRowElement>, job: Job) {
    if ((event.target as HTMLElement).closest("a")) return;
    router.push(boardHref(job));
  }

  const showFooter = jobs !== null && (jobs.length > 0 || offset > 0);

  return (
    <Table
      label="Jobs"
      footer={
        showFooter ? (
          <TableFooter>
            <Pager offset={offset} limit={limit} count={jobs.length} onChange={onPage} label="Jobs pages" />
          </TableFooter>
        ) : null
      }
    >
      <THead>
        <TR>
          <TH>Job</TH>
          <TH>Status</TH>
          <TH>Headcount</TH>
          <TH>Created</TH>
        </TR>
      </THead>
      <TBody>
        {jobs === null ? (
          <TR className={styles.static}>
            <TD colSpan={COLUMNS} className={styles.skeletonCell}>
              <Skeleton rows={6} label="Loading jobs" />
            </TD>
          </TR>
        ) : jobs.length === 0 ? (
          <TR className={styles.static}>
            <TD colSpan={COLUMNS}>
              {offset > 0 ? (
                <EmptyState
                  icon="briefcase"
                  title="No more jobs"
                  description="You've reached the end of the list. Go back a page to see more."
                />
              ) : (
                <EmptyState icon="briefcase" {...emptyCopy[status]} />
              )}
            </TD>
          </TR>
        ) : (
          jobs.map((job) => {
            const description = job.description?.trim();
            return (
              <TR key={job.id} className={styles.clickable} onClick={(event) => openRow(event, job)}>
                <TD className={styles.jobCell}>
                  <PrimaryCell secondary={description || undefined}>
                    <Link href={boardHref(job)} title={job.title}>
                      {job.title}
                    </Link>
                  </PrimaryCell>
                </TD>
                <TD>
                  <Badge tone={job.status} />
                </TD>
                <TD className={styles.number}>{job.headcount}</TD>
                <TD className={styles.date}>{formatDate(job.created_at)}</TD>
              </TR>
            );
          })
        )}
      </TBody>
    </Table>
  );
}
