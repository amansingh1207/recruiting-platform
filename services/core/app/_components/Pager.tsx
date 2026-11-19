"use client";

import { Icon } from "./icons";
import styles from "./Pager.module.css";

export function Pager({
  offset,
  limit,
  count,
  onChange,
  label = "Pagination",
}: {
  offset: number;
  limit: number;
  count: number;
  onChange: (offset: number) => void;
  label?: string;
}) {
  const empty = count === 0;
  if (empty && offset === 0) return null;

  const start = offset + 1;
  const end = offset + count;
  const atStart = offset === 0;
  const atEnd = count < limit;

  return (
    <nav className={styles.pager} aria-label={label}>
      <span className={styles.range}>
        {empty ? "No results on this page" : `Showing ${start}–${end}`}
      </span>
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          aria-label="Previous page"
          disabled={atStart}
          onClick={() => onChange(Math.max(0, offset - limit))}
        >
          <Icon name="chevron-left" size={14} />
        </button>
        <button
          type="button"
          className={styles.button}
          aria-label="Next page"
          disabled={atEnd}
          onClick={() => onChange(offset + limit)}
        >
          <Icon name="chevron-right" size={14} />
        </button>
      </div>
    </nav>
  );
}
