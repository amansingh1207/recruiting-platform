import type { ReactNode } from "react";
import { cx } from "../_lib/cx";
import styles from "./PageHeader.module.css";

export function PageHeader({
  eyebrow,
  eyebrowTone = "neutral",
  title,
  meta,
  actions,
}: {
  eyebrow?: string;
  eyebrowTone?: "neutral" | "success" | "danger";
  title: string;
  meta?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className={styles.header}>
      <div className={styles.heading}>
        {eyebrow ? (
          <p className={styles.eyebrow}>
            <span className={cx(styles.dot, styles[eyebrowTone])} aria-hidden="true" />
            {eyebrow}
          </p>
        ) : null}
        <h1 className={styles.title}>{title}</h1>
        {meta ? <p className={styles.meta}>{meta}</p> : null}
      </div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </div>
  );
}
