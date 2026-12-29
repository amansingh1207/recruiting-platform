import { STAGE_LABELS, type Stage } from "../jobs/[id]/applications/stages";
import { Brand } from "./Brand";
import styles from "./AuthAside.module.css";

// The path to a hire. Rejected is a stage too, but not a step on this path.
const STEPS: Stage[] = ["applied", "screening", "interview", "offer", "hired"];

/** The coloured half of the sign-in pages: a headline above the hiring steps. */
export function AuthAside({
  label,
  headline,
  sentence,
}: {
  label: string;
  headline: string;
  sentence: string;
}) {
  return (
    <aside className={styles.aside} aria-label={label}>
      <Brand tone="dark" />
      <div className={styles.copy}>
        <p className={styles.headline}>{headline}</p>
        <p className={styles.sentence}>{sentence}</p>
      </div>
      <ol className={styles.steps} aria-label="Hiring stages">
        {STEPS.map((stage) => (
          <li key={stage} className={styles.step}>
            {STAGE_LABELS[stage]}
          </li>
        ))}
      </ol>
    </aside>
  );
}
