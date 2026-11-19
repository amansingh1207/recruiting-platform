"use client";

import { useState } from "react";
import { Icon } from "../../../_components/icons";
import { ApplicationCard } from "./ApplicationCard";
import { STAGE_LABELS, type BoardApplication, type MoveHandlers, type Stage } from "./stages";
import styles from "./BoardColumn.module.css";

const VISIBLE = 6;

/**
 * One stage of the board. It shows the first six cards and a "Show N more"
 * button that expands the column in place: every card is already loaded.
 */
export function BoardColumn({
  stage,
  applications,
  move,
}: {
  stage: Stage;
  applications: BoardApplication[];
  move: MoveHandlers;
}) {
  const [expanded, setExpanded] = useState(false);
  const label = STAGE_LABELS[stage];
  const headingId = `stage-${stage}`;
  const shown = expanded ? applications : applications.slice(0, VISIBLE);
  const hidden = applications.length - shown.length;

  return (
    <section className={styles.column} aria-labelledby={headingId}>
      <header className={styles.header} style={{ background: `var(--stage-${stage}-bg)` }}>
        <span className={styles.dot} style={{ background: `var(--stage-${stage})` }} aria-hidden="true" />
        <h2 id={headingId} className={styles.title} style={{ color: `var(--stage-${stage})` }}>
          {label}
        </h2>
        <span className={styles.count} aria-label={`${applications.length} applications`}>
          {applications.length}
        </span>
      </header>

      {applications.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon} aria-hidden="true">
            <Icon name="inbox" size={16} />
          </span>
          <p className={styles.emptyTitle}>No applications in {label}</p>
          <p className={styles.emptyText}>They appear here when they reach this stage.</p>
        </div>
      ) : (
        <ul className={styles.list}>
          {shown.map((application) => (
            <li key={application.id}>
              <ApplicationCard application={application} move={move} />
            </li>
          ))}
        </ul>
      )}

      {hidden > 0 ? (
        <button type="button" className={styles.more} onClick={() => setExpanded(true)}>
          Show {hidden} more
        </button>
      ) : null}
    </section>
  );
}
