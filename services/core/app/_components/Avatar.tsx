import { cx } from "../_lib/cx";
import { initials } from "../_lib/format";
import { Icon } from "./icons";
import styles from "./Avatar.module.css";

export type AvatarSize = 28 | 32 | 52;

export function Avatar({
  name,
  size = 32,
  generic = false,
  className,
}: {
  name: string;
  size?: AvatarSize;
  generic?: boolean;
  className?: string;
}) {
  const label = generic ? "" : initials(name);

  return (
    <span
      className={cx(styles.avatar, className)}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.36)) }}
      aria-hidden="true"
    >
      {label || <Icon name="user" size={Math.round(size * 0.5)} />}
    </span>
  );
}
