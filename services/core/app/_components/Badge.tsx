import type { ReactNode } from "react";
import { cx } from "../_lib/cx";
import styles from "./Badge.module.css";

export type BadgeTone =
  | "applied"
  | "screening"
  | "interview"
  | "offer"
  | "hired"
  | "rejected"
  | "open"
  | "closed";

const defaultLabel: Record<BadgeTone, string> = {
  applied: "Applied",
  screening: "Screening",
  interview: "Interview",
  offer: "Offer",
  hired: "Hired",
  rejected: "Rejected",
  open: "Open",
  closed: "Closed",
};

export function Badge({
  tone,
  children,
  className,
}: {
  tone: BadgeTone;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <span className={cx(styles.badge, styles[tone], className)}>
      <span className={styles.dot} aria-hidden="true" />
      {children ?? defaultLabel[tone]}
    </span>
  );
}
