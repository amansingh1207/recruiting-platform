"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "../../_components/Button";
import { Panel } from "../../_components/Panel";
import type { ToastTone } from "../../_components/Toast";
import { apiJson, errorMessage } from "../../_lib/api";
import { formatDate, relativeTime } from "../../_lib/format";
import styles from "./Notes.module.css";

// One note as GET /api/applications/{id} and POST /api/applications/{id}/notes
// return it. The API gives author_id only, so the UI shows no author.
export interface Note {
  id: string;
  body: string;
  created_at: string;
}

export function Notes({
  applicationId,
  initialNotes,
  onToast,
}: {
  applicationId: string;
  /** Newest first, as the API returns them. */
  initialNotes: Note[];
  onToast: (tone: ToastTone, message: string) => void;
}) {
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isMac = typeof navigator !== "undefined" && /mac/i.test(navigator.platform);
  const body = text.trim();

  async function save() {
    // An empty note never reaches the API; the button is disabled for it too.
    if (!body || saving) return;
    setSaving(true);
    setError(null);

    try {
      const note = await apiJson<Note>(`/api/applications/${encodeURIComponent(applicationId)}/notes`, {
        method: "POST",
        body: JSON.stringify({ body }),
      });
      setNotes((current) => [note, ...current]);
      setText("");
      onToast("success", "Note added");
    } catch (failure) {
      // The typed text stays, so a failed save never loses a drafted note.
      setError(errorMessage(failure));
    } finally {
      setSaving(false);
      textareaRef.current?.focus();
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void save();
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      void save();
    }
  }

  return (
    <Panel title="Notes" meta={`${notes.length} ${notes.length === 1 ? "note" : "notes"}`} className={styles.panel}>
      {notes.length === 0 ? (
        <p className={styles.empty}>No notes yet. Add the first one below.</p>
      ) : (
        <ul className={styles.list}>
          {notes.map((note) => (
            <li key={note.id} className={styles.note}>
              <time className={styles.time} dateTime={note.created_at} title={formatDate(note.created_at)}>
                {relativeTime(note.created_at)}
              </time>
              <p className={styles.body}>{note.body}</p>
            </li>
          ))}
        </ul>
      )}

      <form className={styles.composer} onSubmit={onSubmit} aria-busy={saving || undefined}>
        <textarea
          ref={textareaRef}
          className={styles.textarea}
          aria-label="Add a note"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "note-error" : undefined}
          placeholder="Write a note about this application"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          readOnly={saving}
        />
        <div className={styles.footer}>
          <span className={styles.hint}>{isMac ? "⌘↵" : "Ctrl+Enter"} to add</span>
          <Button type="submit" variant="primary" size="sm" disabled={!body} loading={saving}>
            Add note
          </Button>
        </div>
      </form>

      {error ? (
        <p id="note-error" className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </Panel>
  );
}
