import { Skeleton } from "../../../_components/Feedback";
import { BoardColumn } from "./BoardColumn";
import { STAGES, STAGE_LABELS, type BoardApplication, type MoveHandlers, type Stage } from "./stages";
import styles from "./Board.module.css";
import columnStyles from "./BoardColumn.module.css";

/** Six stage columns, in pipeline order, each holding that stage's applications. */
export function Board({ applications, move }: { applications: BoardApplication[]; move: MoveHandlers }) {
  const byStage = new Map<Stage, BoardApplication[]>(STAGES.map((stage) => [stage, []]));
  for (const application of applications) {
    byStage.get(application.stage)?.push(application);
  }

  return (
    <div className={styles.board}>
      {STAGES.map((stage) => (
        <BoardColumn key={stage} stage={stage} applications={byStage.get(stage) ?? []} move={move} />
      ))}
    </div>
  );
}

/** The board's loading state: six columns of three skeleton cards. */
export function BoardSkeleton() {
  return (
    <div className={styles.board} aria-busy="true">
      {STAGES.map((stage) => (
        <div key={stage} className={columnStyles.column}>
          <Skeleton rows={3} variant="card" label={`Loading ${STAGE_LABELS[stage]}`} />
        </div>
      ))}
    </div>
  );
}
