"use client";

import { Avatar } from "../_components/Avatar";
import { EmptyState, Skeleton } from "../_components/Feedback";
import { Pager } from "../_components/Pager";
import { Table, TableFooter, TBody, TD, TH, THead, TR } from "../_components/Table";
import { formatDate } from "../_lib/format";
import styles from "./CandidatesTable.module.css";

// One row of GET /api/candidates and GET /api/candidates/search.
export interface Candidate {
  id: string;
  name: string;
  email: string;
  resume_uri: string | null;
  created_at: string;
}

const COLUMNS = 3;
// GET /api/candidates/search returns at most 50 matches and has no paging.
const SEARCH_CAP = 50;

function matchesLabel(count: number): string {
  return `${count} ${count === 1 ? "match" : "matches"}`;
}

export function CandidatesTable({
  query,
  offset,
  limit,
  candidates,
  onPage,
}: {
  /** The active search, or "" for the paged list. */
  query: string;
  offset: number;
  limit: number;
  /** null while loading. */
  candidates: Candidate[] | null;
  onPage: (offset: number) => void;
}) {
  const searching = query !== "";

  let footer = null;
  if (candidates !== null && searching && candidates.length > 0) {
    footer = (
      <TableFooter>
        <span>
          {candidates.length >= SEARCH_CAP
            ? `Showing the first ${SEARCH_CAP} matches. Add more words to narrow the search.`
            : `${matchesLabel(candidates.length)} for “${query}”`}
        </span>
      </TableFooter>
    );
  } else if (candidates !== null && !searching && (candidates.length > 0 || offset > 0)) {
    footer = (
      <TableFooter>
        <Pager
          offset={offset}
          limit={limit}
          count={candidates.length}
          onChange={onPage}
          label="Candidates pages"
        />
      </TableFooter>
    );
  }

  return (
    <Table label={searching ? `Candidates matching ${query}` : "Candidates"} footer={footer}>
      <THead>
        <TR>
          <TH>Candidate</TH>
          <TH>Email</TH>
          <TH>Added</TH>
        </TR>
      </THead>
      <TBody>
        {candidates === null ? (
          <TR className={styles.static}>
            <TD colSpan={COLUMNS} className={styles.skeletonCell}>
              <Skeleton rows={6} label={searching ? "Searching candidates" : "Loading candidates"} />
            </TD>
          </TR>
        ) : candidates.length === 0 ? (
          <TR className={styles.static}>
            <TD colSpan={COLUMNS}>
              {searching ? (
                <EmptyState
                  icon="search"
                  title={`No candidates match “${query}”`}
                  description="Try a different name, an email, or a word from their resume."
                />
              ) : offset > 0 ? (
                <EmptyState
                  icon="users"
                  title="No more candidates"
                  description="You've reached the end of the list. Go back a page to see more."
                />
              ) : (
                <EmptyState
                  icon="users"
                  title="No candidates yet"
                  description="Candidates appear here once they apply to one of your jobs."
                />
              )}
            </TD>
          </TR>
        ) : (
          candidates.map((candidate) => (
            <TR key={candidate.id}>
              <TD className={styles.nameCell}>
                <div className={styles.person}>
                  <Avatar name={candidate.name} size={32} />
                  <span className={styles.name} title={candidate.name}>
                    {candidate.name}
                  </span>
                </div>
              </TD>
              <TD className={styles.emailCell}>
                <span className={styles.truncate} title={candidate.email}>
                  {candidate.email}
                </span>
              </TD>
              <TD className={styles.date}>{formatDate(candidate.created_at)}</TD>
            </TR>
          ))
        )}
      </TBody>
    </Table>
  );
}
