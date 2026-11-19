import type { ButtonHTMLAttributes } from "react";
import { cx } from "../_lib/cx";
import { Icon, type IconName } from "./icons";
import { Spinner } from "./Spinner";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "md" | "sm";
  leadingIcon?: IconName;
  loading?: boolean;
}

export function Button({
  variant = "secondary",
  size = "md",
  leadingIcon,
  loading = false,
  disabled,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={cx(styles.button, styles[variant], size === "sm" && styles.sm, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <Spinner size={size === "sm" ? 12 : 14} />
      ) : leadingIcon ? (
        <Icon name={leadingIcon} className={styles.icon} />
      ) : null}
      {children}
    </button>
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon: IconName;
  tone?: "default" | "rail";
}

export function IconButton({
  label,
  icon,
  tone = "default",
  className,
  type = "button",
  title,
  ...rest
}: IconButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      aria-label={label}
      title={title ?? label}
      className={cx(styles.iconButton, tone === "rail" && styles.rail, className)}
    >
      <Icon name={icon} size={16} />
    </button>
  );
}
