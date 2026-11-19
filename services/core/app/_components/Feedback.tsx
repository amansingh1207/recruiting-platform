import type { ReactNode } from "react";
import { cx } from "../_lib/cx";
import { Button } from "./Button";
import { Icon, type IconName } from "./icons";
import { Spinner } from "./Spinner";
import styles from "./Feedback.module.css";

export function Alert({
  title,
  children,
  action,
  tone = "danger",
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  tone?: "danger";
}) {
  return (
    <div className={cx(styles.alert, styles[tone])} role="alert">
      <Icon name="alert-triangle" size={20} className={styles.alertIcon} />
      <div className={styles.alertBody}>
        <p className={styles.alertTitle}>{title}</p>
        {children ? <div className={styles.alertText}>{children}</div> : null}
      </div>
      {action ? <div className={styles.alertAction}>{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <Alert
      title={title}
      action={
        onRetry ? (
          <Button size="sm" onClick={onRetry}>
            Try again
          </Button>
        ) : undefined
      }
    >
      {message}
    </Alert>
  );
}

export function EmptyState({
  icon = "inbox",
  title,
  description,
  action,
}: {
  icon?: IconName;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className={styles.empty}>
      <span className={styles.emptyIcon}>
        <Icon name={icon} size={20} />
      </span>
      <p className={styles.emptyTitle}>{title}</p>
      <p className={styles.emptyText}>{description}</p>
      {action ? <div className={styles.emptyAction}>{action}</div> : null}
    </div>
  );
}

export function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <div className={styles.loading} role="status">
      <Spinner size={18} />
      <span>{label}</span>
    </div>
  );
}

export function Skeleton({
  rows = 6,
  variant = "row",
  label = "Loading",
}: {
  rows?: number;
  variant?: "row" | "card" | "block";
  label?: string;
}) {
  return (
    <div className={styles.skeleton} role="status" aria-live="polite">
      <span className={styles.srOnly}>{label}</span>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className={cx(styles.skel, styles[variant])} aria-hidden="true" />
      ))}
    </div>
  );
}
