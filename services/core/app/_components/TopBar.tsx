import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "../_lib/cx";
import { Button } from "./Button";
import styles from "./TopBar.module.css";

export interface Crumb {
  label: string;
  href?: string;
}

export function TopBar({
  crumbs = [],
  actions,
  onMenu,
  menuOpen = false,
}: {
  crumbs?: Crumb[];
  actions?: ReactNode;
  onMenu?: () => void;
  menuOpen?: boolean;
}) {
  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        {onMenu ? (
          <div className={styles.menuWrap}>
            <Button
              variant="ghost"
              size="sm"
              onClick={onMenu}
              aria-expanded={menuOpen}
              aria-controls="app-rail"
            >
              Menu
            </Button>
          </div>
        ) : null}

        {crumbs.length > 0 ? (
          <ol className={styles.crumbs} aria-label="Breadcrumb">
            {crumbs.map((crumb, index) => {
              const current = index === crumbs.length - 1;
              return (
                <li key={`${crumb.label}-${index}`}>
                  {index > 0 ? (
                    <span className={styles.sep} aria-hidden="true">
                      /
                    </span>
                  ) : null}
                  {crumb.href && !current ? (
                    <Link href={crumb.href}>{crumb.label}</Link>
                  ) : (
                    <span
                      className={cx(current && styles.crumbCurrent)}
                      aria-current={current ? "page" : undefined}
                    >
                      {crumb.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        ) : null}
      </div>

      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </header>
  );
}
