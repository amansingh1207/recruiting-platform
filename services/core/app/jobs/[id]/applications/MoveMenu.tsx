"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../../../_components/icons";
import { cx } from "../../../_lib/cx";
import { STAGES, STAGE_LABELS, type Stage } from "./stages";
import styles from "./MoveMenu.module.css";

const MENU_WIDTH = 200;
const GAP = 4;
const EDGE = 8;

/**
 * The card's Move button and its stage menu (design system §11.8). The menu
 * opens in a portal with fixed positioning, so the board's sideways scroll
 * never clips it. Arrow keys move between stages, Enter or Space picks one,
 * and Escape, Tab or a click outside closes it and returns focus to the button.
 */
export function MoveMenu({
  stage,
  candidateName,
  busy,
  autoFocus,
  onMove,
}: {
  stage: Stage;
  candidateName: string;
  /** A move is in flight: the button stays focusable but does nothing. */
  busy: boolean;
  /** Focus the button on mount, so keyboard users keep their place after a move. */
  autoFocus: boolean;
  onMove: (stage: Stage) => void;
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (autoFocus) buttonRef.current?.focus();
  }, [autoFocus]);

  function openMenu() {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const left = Math.max(EDGE, Math.min(rect.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - EDGE));
    setPosition({ top: rect.bottom + GAP, left });
    setOpen(true);
  }

  function close(returnFocus: boolean) {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }

  function items(): HTMLButtonElement[] {
    return [...(menuRef.current?.querySelectorAll<HTMLButtonElement>("[role='menuitemradio']") ?? [])];
  }

  // Open upwards when there is no room below the button.
  useLayoutEffect(() => {
    if (!open || !menuRef.current || !buttonRef.current) return;
    const menuHeight = menuRef.current.offsetHeight;
    const rect = buttonRef.current.getBoundingClientRect();
    if (rect.bottom + GAP + menuHeight > window.innerHeight - EDGE && rect.top - GAP - menuHeight > EDGE) {
      setPosition((current) => (current ? { ...current, top: rect.top - GAP - menuHeight } : current));
    }
  }, [open]);

  // Start on the current stage.
  useEffect(() => {
    if (!open) return;
    const all = items();
    (all.find((item) => item.dataset.stage === stage) ?? all[0])?.focus();
  }, [open, stage]);

  // A click outside, a scroll or a resize closes the menu.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      close(false);
    };
    const onScroll = (event: Event) => {
      if (menuRef.current?.contains(event.target as Node)) return;
      close(false);
    };
    const onResize = () => close(false);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  function onMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const all = items();
    const index = all.indexOf(document.activeElement as HTMLButtonElement);
    const focusAt = (next: number) => all[(next + all.length) % all.length]?.focus();
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusAt(index + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        focusAt(index - 1);
        break;
      case "Home":
        event.preventDefault();
        focusAt(0);
        break;
      case "End":
        event.preventDefault();
        focusAt(all.length - 1);
        break;
      case "Escape":
      case "Tab":
        event.preventDefault();
        close(true);
        break;
    }
  }

  function choose(next: Stage) {
    close(true);
    if (next !== stage) onMove(next);
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-label={`Move ${candidateName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-disabled={busy || undefined}
        onClick={() => {
          if (busy) return;
          if (open) close(true);
          else openMenu();
        }}
      >
        Move
        <Icon name="chevron-down" size={12} />
      </button>

      {open && position
        ? createPortal(
            <div
              ref={menuRef}
              id={menuId}
              role="menu"
              aria-label={`Move ${candidateName} to stage`}
              className={styles.menu}
              style={{ top: position.top, left: position.left }}
              onKeyDown={onMenuKeyDown}
            >
              <p className={styles.label} aria-hidden="true">
                Move to stage
              </p>
              {STAGES.map((option) => {
                const current = option === stage;
                return (
                  <div key={option} role="none">
                    {option === "hired" ? <div className={styles.separator} role="separator" /> : null}
                    <button
                      type="button"
                      role="menuitemradio"
                      aria-checked={current}
                      tabIndex={-1}
                      data-stage={option}
                      className={cx(styles.item, current && styles.current)}
                      onClick={() => choose(option)}
                    >
                      <span
                        className={styles.dot}
                        style={{ background: `var(--stage-${option})` }}
                        aria-hidden="true"
                      />
                      {STAGE_LABELS[option]}
                      {current ? <Icon name="check" size={14} className={styles.check} /> : null}
                    </button>
                  </div>
                );
              })}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
