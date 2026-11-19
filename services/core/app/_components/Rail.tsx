import Link from "next/link";
import { cx } from "../_lib/cx";
import { workspaceLabel } from "../_lib/format";
import { roleLabel, type Session } from "../_lib/session";
import { Avatar } from "./Avatar";
import { IconButton } from "./Button";
import { Icon, type IconName } from "./icons";
import styles from "./Rail.module.css";

const items: Array<{ href: string; label: string; icon: IconName }> = [
  { href: "/jobs", label: "Jobs", icon: "briefcase" },
  { href: "/candidates", label: "Candidates", icon: "users" },
];

export function Rail({
  session,
  pathname,
  open,
  onNavigate,
  onSignOut,
  onClose,
}: {
  session: Session | null;
  pathname: string;
  open: boolean;
  onNavigate: () => void;
  onSignOut?: () => void;
  onClose?: () => void;
}) {
  const workspace = workspaceLabel(session?.email);
  const email = session?.email ?? "Not signed in";
  const role = session ? roleLabel(session.role) : "Signed out";

  return (
    <aside id="app-rail" className={cx(styles.rail, open && styles.open)} aria-label="Workspace">
      <div className={styles.workspace}>
        <span className={styles.mark} aria-hidden="true">
          {workspace.charAt(0).toUpperCase()}
        </span>
        <div className={styles.workspaceText}>
          <span className={styles.workspaceName}>{workspace}</span>
          <span className={styles.workspaceCaption}>Recruiting workspace</span>
        </div>
        {onClose ? (
          <IconButton
            label="Close navigation"
            icon="x"
            tone="rail"
            className={styles.close}
            onClick={onClose}
          />
        ) : null}
      </div>

      <nav className={styles.nav} aria-label="Primary">
        <p className={styles.sectionLabel}>Workspace</p>
        <ul className={styles.list}>
          {items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  title={item.label}
                  aria-current={active ? "page" : undefined}
                  onClick={onNavigate}
                  className={cx(styles.item, active && styles.active)}
                >
                  <Icon name={item.icon} size={16} />
                  <span className={styles.label}>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className={styles.footer}>
        <Avatar name="" size={32} generic />
        <div className={styles.identity}>
          <span className={styles.email} title={email}>
            {email}
          </span>
          <span className={styles.role}>{role}</span>
        </div>
        <IconButton
          label="Sign out"
          icon="log-out"
          tone="rail"
          onClick={onSignOut}
          disabled={!onSignOut}
          title={onSignOut ? "Sign out" : "Sign out is wired in FE-3"}
        />
      </div>
    </aside>
  );
}
