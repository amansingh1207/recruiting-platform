"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "../_lib/cx";
import { Icon } from "./icons";
import styles from "./Toast.module.css";

export type ToastTone = "success" | "danger";

export interface ToastItem {
  id: number;
  tone: ToastTone;
  message: string;
}

const MAX_TOASTS = 3;
const DISMISS_MS = 4000;

/** Toast state for one page: `show` adds a toast, keeping the newest three. */
export function useToasts() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback((tone: ToastTone, message: string) => {
    nextId.current += 1;
    const toast = { id: nextId.current, tone, message };
    setToasts((current) => [...current, toast].slice(-MAX_TOASTS));
  }, []);

  return { toasts, show, dismiss };
}

/**
 * Bottom-right stack. Success toasts are polite status messages, failures are
 * alerts; each dismisses itself after 4s, and hovering pauses that.
 */
export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div className={styles.stack}>
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

function Toast({ toast, onDismiss }: { toast: ToastItem; onDismiss: (id: number) => void }) {
  const [paused, setPaused] = useState(false);
  const remaining = useRef(DISMISS_MS);

  useEffect(() => {
    if (paused) return;
    const started = Date.now();
    const timer = window.setTimeout(() => onDismiss(toast.id), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current -= Date.now() - started;
    };
  }, [paused, toast.id, onDismiss]);

  return (
    <div
      className={styles.toast}
      role={toast.tone === "danger" ? "alert" : "status"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span className={cx(styles.icon, styles[toast.tone])} aria-hidden="true">
        <Icon name={toast.tone === "danger" ? "alert-triangle" : "check"} size={toast.tone === "danger" ? 16 : 10} />
      </span>
      <span className={styles.message}>{toast.message}</span>
    </div>
  );
}
