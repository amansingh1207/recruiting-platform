import { cx } from "../_lib/cx";
import styles from "./Brand.module.css";

/**
 * The product mark, three rising steps for a candidate moving through the
 * stages, next to the wordmark.
 */
export function Brand({
  suffix,
  tone = "light",
}: {
  suffix?: string;
  /** "dark" is for use on the aubergine surfaces. */
  tone?: "light" | "dark";
}) {
  return (
    <span className={cx(styles.brand, tone === "dark" && styles.dark)}>
      <svg className={styles.mark} width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect className={styles.tile} width="32" height="32" rx="9" />
        <rect className={styles.step} x="7" y="17" width="5" height="8" rx="1.5" />
        <rect className={styles.step} x="13.5" y="12" width="5" height="13" rx="1.5" />
        <rect className={styles.top} x="20" y="7" width="5" height="18" rx="1.5" />
      </svg>
      <span className={styles.wordmark}>Recruiting</span>
      {suffix ? <span className={styles.suffix}>{suffix}</span> : null}
    </span>
  );
}
