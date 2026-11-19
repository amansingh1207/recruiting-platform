import type { ReactNode } from "react";
import { cx } from "../_lib/cx";
import styles from "./Panel.module.css";

export function Card({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article" | "aside";
}) {
  return <Tag className={cx(styles.panel, styles.card, className)}>{children}</Tag>;
}

export function Panel({
  title,
  meta,
  actions,
  children,
  className,
  bodyClassName,
  as: Tag = "section",
}: {
  title?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  as?: "section" | "div" | "article" | "aside";
}) {
  const hasHeader = Boolean(title || meta || actions);

  return (
    <Tag className={cx(styles.panel, className)}>
      {hasHeader ? (
        <header className={styles.header}>
          {title ? <h2 className={styles.title}>{title}</h2> : null}
          {meta || actions ? (
            <div className={styles.right}>
              {meta ? <span className={styles.meta}>{meta}</span> : null}
              {actions ? <div className={styles.actions}>{actions}</div> : null}
            </div>
          ) : null}
        </header>
      ) : null}
      <div className={cx(styles.body, bodyClassName)}>{children}</div>
    </Tag>
  );
}
