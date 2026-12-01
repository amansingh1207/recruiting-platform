"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "../../../_components/AppShell";
import { Badge, type BadgeTone } from "../../../_components/Badge";
import { Button } from "../../../_components/Button";
import { EmptyState, ErrorState, Skeleton } from "../../../_components/Feedback";
import { Select } from "../../../_components/Field";
import { PageHeader } from "../../../_components/PageHeader";
import { Table, TBody, TD, TH, THead, TR } from "../../../_components/Table";
import { ApiError, apiJson, errorMessage } from "../../../_lib/api";
import { readToken } from "../../../_lib/session";
import styles from "./RankingView.module.css";

/** One row of GET /api/jobs/{id}/ranking. */
interface RankedRow {
  rank: number;
  application_id: string;
  candidate_id: string;
  name: string;
  score: number;
  reason: string;
  method: "llm" | "cosine";
  stage: string | null;
}

interface Ranking {
  job: { id: string; title: string };
  top: number;
  total_applicants: number;
  ranking: RankedRow[];
}

type View =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "not-found" }
  | { kind: "ready"; data: Ranking };

const TOP_CHOICES = [5, 10, 20, 50];
const DEFAULT_TOP = 10;
// Skeletons stay at least this long so a fast load does not flash.
const MIN_LOADING_MS = 300;

const STAGE_TONES = new Set<string>(["applied", "screening", "interview", "offer", "hired", "rejected"]);

function percent(score: number): string {
  return `${Math.round(score * 100)}%`;
}

export function RankingView() {
  const { id } = useParams<{ id: string }>();
  const [top, setTop] = useState(DEFAULT_TOP);
  const [view, setView] = useState<View>({ kind: "loading" });
  const [refreshing, setRefreshing] = useState(false);
  // Only the latest request may update the page, so a slow earlier answer
  // never replaces a newer one.
  const requestId = useRef(0);

  const load = useCallback(
    async (mode: "initial" | "refresh") => {
      const current = ++requestId.current;
      if (mode === "initial") setView({ kind: "loading" });
      else setRefreshing(true);
      const started = Date.now();

      let next: View;
      try {
        const data = await apiJson<Ranking>(`/api/jobs/${encodeURIComponent(id)}/ranking?top=${top}`);
        next = { kind: "ready", data };
      } catch (error) {
        next =
          error instanceof ApiError && error.status === 404
            ? { kind: "not-found" }
            : { kind: "error", message: errorMessage(error) };
      }

      const wait = MIN_LOADING_MS - (Date.now() - started);
      if (mode === "initial" && wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
      if (current !== requestId.current) return;
      setView(next);
      setRefreshing(false);
    },
    [id, top],
  );

  useEffect(() => {
    // Signed out, AppShell is already redirecting to /login; asking the API
    // first would only add a 401.
    if (!readToken()) return;
    void load("initial");
  }, [load]);

  const boardHref = `/jobs/${encodeURIComponent(id)}/applications`;
  const rows = view.kind === "ready" ? view.data.ranking : [];
  const usedLlm = rows.some((row) => row.method === "llm");
  // The job's own crumb appears once the job is known, so a missing job never
  // links to a board that does not exist.
  const breadcrumb =
    view.kind === "ready"
      ? [
          { label: "Jobs", href: "/jobs" },
          { label: view.data.job.title, href: boardHref },
          { label: "Top applicants" },
        ]
      : [{ label: "Jobs", href: "/jobs" }, { label: "Top applicants" }];

  return (
    <AppShell breadcrumb={breadcrumb}>
      <div className={styles.page}>
        <PageHeader
          title={view.kind === "ready" ? `Top applicants: ${view.data.job.title}` : "Top applicants"}
          meta={
            view.kind === "ready"
              ? `Best ${rows.length} of ${view.data.total_applicants} ${
                  view.data.total_applicants === 1 ? "applicant" : "applicants"
                }, ranked by how well their resume fits this job`
              : undefined
          }
          actions={
            view.kind === "not-found" ? undefined : (
              <div className={styles.actions}>
                <div className={styles.topSelect}>
                  <Select
                    label="Show"
                    value={String(top)}
                    onChange={(event) => setTop(Number(event.target.value))}
                    disabled={view.kind === "loading"}
                  >
                    {TOP_CHOICES.map((choice) => (
                      <option key={choice} value={choice}>
                        Top {choice}
                      </option>
                    ))}
                  </Select>
                </div>
                <Button
                  size="sm"
                  onClick={() => void load("refresh")}
                  loading={refreshing}
                  disabled={view.kind === "loading"}
                >
                  Refresh
                </Button>
                <Link href={boardHref} className={styles.linkButton}>
                  Open board
                </Link>
              </div>
            )
          }
        />

        {view.kind === "loading" ? <Skeleton rows={6} label="Ranking applicants" /> : null}

        {view.kind === "error" ? (
          <ErrorState
            title="Couldn't rank the applicants"
            message={view.message}
            onRetry={() => void load("initial")}
          />
        ) : null}

        {view.kind === "not-found" ? (
          <EmptyState
            icon="briefcase"
            title="Job not found"
            description="This job doesn't exist in your workspace. Go back to Jobs and open another one."
            action={
              <Link href="/jobs" className={styles.linkButton}>
                Back to jobs
              </Link>
            }
          />
        ) : null}

        {view.kind === "ready" && rows.length === 0 ? (
          <EmptyState
            icon="inbox"
            title="No applicants yet"
            description="Nobody has applied to this job. Applicants are ranked here as soon as they apply."
          />
        ) : null}

        {view.kind === "ready" && rows.length > 0 ? (
          <>
            <p className={styles.note}>
              {usedLlm
                ? "Ranked by AI. Each reason is a sentence quoted from the applicant's own resume."
                : "Ranked by keyword match with the job description. Each reason is a sentence quoted from the applicant's own resume."}
            </p>
            <Table label={`Top applicants for ${view.data.job.title}`}>
              <THead>
                <TR>
                  <TH className={styles.rankCol}>#</TH>
                  <TH>Applicant</TH>
                  <TH className={styles.scoreCol}>Match</TH>
                  <TH>Why</TH>
                </TR>
              </THead>
              <TBody>
                {rows.map((row) => (
                  <TR key={row.application_id}>
                    <TD className={styles.rankCol}>{row.rank}</TD>
                    <TD className={styles.applicantCell}>
                      <Link href={`/applications/${row.application_id}`} className={styles.name}>
                        {row.name}
                      </Link>
                      {row.stage && STAGE_TONES.has(row.stage) ? (
                        <Badge tone={row.stage as BadgeTone} className={styles.stage} />
                      ) : null}
                    </TD>
                    <TD className={styles.scoreCol}>
                      <span className={styles.score}>{percent(row.score)}</span>
                      <span className={styles.bar} aria-hidden="true">
                        <span className={styles.barFill} style={{ width: percent(row.score) }} />
                      </span>
                    </TD>
                    <TD className={styles.reasonCell}>
                      {row.reason ? (
                        <blockquote className={styles.reason}>&ldquo;{row.reason}&rdquo;</blockquote>
                      ) : (
                        <span className={styles.noReason}>No resume text yet</span>
                      )}
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
