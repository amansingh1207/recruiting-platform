"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cx } from "../_lib/cx";
import { Icon } from "./icons";
import styles from "./Field.module.css";

interface FieldShellProps {
  label: string;
  hint?: string;
  error?: string;
  id: string;
  children: (describedBy: string | undefined) => ReactNode;
}

function FieldShell({ label, hint, error, id, children }: FieldShellProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      {children(describedBy)}
      {error ? (
        <p className={styles.error} id={errorId}>
          <Icon name="alert-triangle" size={12} />
          {error}
        </p>
      ) : hint ? (
        <p className={styles.hint} id={hintId}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  label: string;
  hint?: string;
  error?: string;
  id?: string;
}

export function Field({ label, hint, error, id, className, ...rest }: FieldProps) {
  const generated = useId();
  const fieldId = id ?? generated;

  return (
    <FieldShell label={label} hint={hint} error={error} id={fieldId}>
      {(describedBy) => (
        <input
          {...rest}
          id={fieldId}
          className={cx(styles.input, error && styles.invalid, className)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
      )}
    </FieldShell>
  );
}

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> {
  label: string;
  hint?: string;
  error?: string;
  id?: string;
}

export function Textarea({ label, hint, error, id, className, ...rest }: TextareaProps) {
  const generated = useId();
  const fieldId = id ?? generated;

  return (
    <FieldShell label={label} hint={hint} error={error} id={fieldId}>
      {(describedBy) => (
        <textarea
          {...rest}
          id={fieldId}
          className={cx(styles.input, styles.textarea, error && styles.invalid, className)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
      )}
    </FieldShell>
  );
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "id" | "children"> {
  label: string;
  hint?: string;
  error?: string;
  id?: string;
  children: ReactNode;
}

export function Select({ label, hint, error, id, className, children, ...rest }: SelectProps) {
  const generated = useId();
  const fieldId = id ?? generated;

  return (
    <FieldShell label={label} hint={hint} error={error} id={fieldId}>
      {(describedBy) => (
        <div className={styles.selectWrap}>
          <select
            {...rest}
            id={fieldId}
            className={cx(styles.input, styles.select, error && styles.invalid, className)}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
          >
            {children}
          </select>
          <Icon name="chevron-down" size={14} className={styles.selectIcon} />
        </div>
      )}
    </FieldShell>
  );
}

export interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "onChange" | "value"> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  id?: string;
}

export function SearchInput({
  label,
  value,
  onChange,
  id,
  className,
  placeholder,
  ...rest
}: SearchInputProps) {
  const generated = useId();
  const fieldId = id ?? generated;

  return (
    <div className={styles.field}>
      <label className={styles.srOnly} htmlFor={fieldId}>
        {label}
      </label>
      <div className={styles.search}>
        <Icon name="search" size={14} className={styles.searchIcon} />
        <input
          {...rest}
          id={fieldId}
          type="search"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={cx(styles.input, styles.searchInput, className)}
        />
        {value ? (
          <button
            type="button"
            className={styles.clear}
            aria-label="Clear search"
            onClick={() => {
              onChange("");
              // The button disappears once the box is empty; keep focus in the box.
              document.getElementById(fieldId)?.focus();
            }}
          >
            <Icon name="x" size={14} />
          </button>
        ) : null}
      </div>
    </div>
  );
}
