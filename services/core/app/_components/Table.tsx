import type {
  HTMLAttributes,
  ReactNode,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";
import { cx } from "../_lib/cx";
import styles from "./Table.module.css";

export function Table({
  label,
  children,
  className,
  footer,
}: {
  label: string;
  children: ReactNode;
  className?: string;
  /** Rendered inside the card, under the table, e.g. a TableFooter with a Pager. */
  footer?: ReactNode;
}) {
  return (
    <div className={styles.wrapper}>
      <table className={cx(styles.table, className)} aria-label={label}>
        {children}
      </table>
      {footer}
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return <thead className={styles.thead}>{children}</thead>;
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody>{children}</tbody>;
}

export function TR({
  children,
  className,
  ...rest
}: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr {...rest} className={cx(styles.row, className)}>
      {children}
    </tr>
  );
}

export function TH({ children, className, ...rest }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th {...rest} scope="col" className={cx(styles.th, className)}>
      {children}
    </th>
  );
}

export function TD({ children, className, ...rest }: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td {...rest} className={cx(styles.td, className)}>
      {children}
    </td>
  );
}

export function PrimaryCell({
  children,
  secondary,
}: {
  children: ReactNode;
  secondary?: ReactNode;
}) {
  return (
    <div className={styles.primaryCell}>
      <div className={styles.primaryLine}>{children}</div>
      {secondary ? <div className={styles.secondaryLine}>{secondary}</div> : null}
    </div>
  );
}

export function TableFooter({ children }: { children: ReactNode }) {
  return <div className={styles.footer}>{children}</div>;
}
