import Link from "next/link";
import { Avatar } from "../../../_components/Avatar";
import { relativeTime } from "../../../_lib/format";
import { MoveMenu } from "./MoveMenu";
import type { BoardApplication, MoveHandlers } from "./stages";
import styles from "./ApplicationCard.module.css";

/**
 * One application on the board. The name is the link to the detail page and
 * stretches over the whole card, so the card opens the application.
 */
export function ApplicationCard({
  application,
  move,
}: {
  application: BoardApplication;
  move: MoveHandlers;
}) {
  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <Avatar name={application.candidate_name} size={28} className={styles.avatar} />
        <div className={styles.identity}>
          <Link href={`/applications/${application.id}`} className={styles.name}>
            {application.candidate_name}
          </Link>
          <span className={styles.email} title={application.candidate_email}>
            {application.candidate_email}
          </span>
        </div>
      </div>
      <div className={styles.footer}>
        <span className={styles.meta}>Updated {relativeTime(application.updated_at)}</span>
        <MoveMenu
          stage={application.stage}
          candidateName={application.candidate_name}
          busy={move.movingIds.has(application.id)}
          autoFocus={move.focusId === application.id}
          onMove={(stage) => move.onMove(application, stage)}
        />
      </div>
    </article>
  );
}
