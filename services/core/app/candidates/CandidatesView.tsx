"use client";

import { useCallback, useEffect, useState, type KeyboardEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "../_components/AppShell";
import { ErrorState } from "../_components/Feedback";
import { SearchInput } from "../_components/Field";
import { PageHeader } from "../_components/PageHeader";
import { apiJson, errorMessage } from "../_lib/api";
import { CandidatesTable, type Candidate } from "./CandidatesTable";
import styles from "./CandidatesView.module.css";

const PAGE_SIZE = 50;
// Design system §11.3: search debounces typing by 250ms; Enter searches at once.
const SEARCH_DEBOUNCE_MS = 250;
// Design system §11.11: a skeleton stays at least 300ms so it never flashes.
const MIN_SKELETON_MS = 300;

type LoadState =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; candidates: Candidate[] };

function parseOffset(value: string | null): number {
  const offset = Number(value);
  return Number.isInteger(offset) && offset > 0 ? offset : 0;
}

export function CandidatesView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();
  const offset = parseOffset(searchParams.get("offset"));

  const [text, setText] = useState(query);
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  // The search text and the list page both live in the URL. The page offset is
  // kept while searching, so clearing the search returns to the same page.
  const hrefFor = useCallback(
    (nextQuery: string, nextOffset: number) => {
      const params = new URLSearchParams();
      if (nextQuery) params.set("q", nextQuery);
      if (nextOffset > 0) params.set("offset", String(nextOffset));
      const search = params.toString();
      return search ? `${pathname}?${search}` : pathname;
    },
    [pathname],
  );

  // Back and Forward change the URL without typing: show that search in the box.
  useEffect(() => {
    setText((current) => (current.trim() === query ? current : query));
  }, [query]);

  // Typing updates the URL after a pause. replace, not push, so each keystroke
  // does not become a history entry.
  useEffect(() => {
    const next = text.trim();
    if (next === query) return;
    const timer = window.setTimeout(() => {
      router.replace(hrefFor(next, offset), { scroll: false });
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [text, query, offset, hrefFor, router]);

  function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const next = text.trim();
    if (next !== query) router.replace(hrefFor(next, offset), { scroll: false });
  }

  // A search ignores the page offset, so paging behind a search does not refetch.
  const listOffset = query ? 0 : offset;

  useEffect(() => {
    const controller = new AbortController();
    const started = Date.now();
    setState({ kind: "loading" });

    const path = query
      ? `/api/candidates/search?${new URLSearchParams({ q: query }).toString()}`
      : `/api/candidates?${new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(listOffset) }).toString()}`;

    const settle = (next: LoadState) => {
      const wait = Math.max(0, MIN_SKELETON_MS - (Date.now() - started));
      window.setTimeout(() => {
        if (!controller.signal.aborted) setState(next);
      }, wait);
    };

    apiJson<Candidate[]>(path, { signal: controller.signal })
      .then((candidates) => settle({ kind: "ready", candidates }))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) settle({ kind: "error", message: errorMessage(error) });
      });

    return () => controller.abort();
  }, [query, listOffset, attempt]);

  return (
    <AppShell breadcrumb={[{ label: "Candidates" }]}>
      <div className={styles.page}>
        <PageHeader
          title="Candidates"
          meta="Everyone who has applied to your company. Search by name, email or resume text."
        />

        <div className={styles.toolbar}>
          <div className={styles.search}>
            <SearchInput
              label="Search candidates"
              value={text}
              onChange={setText}
              onKeyDown={onSearchKeyDown}
              placeholder="Search by name, email or resume"
              autoComplete="off"
              spellCheck={false}
            />
          </div>
        </div>

        {state.kind === "error" ? (
          <ErrorState
            title={query ? "Couldn't search candidates" : "Couldn't load candidates"}
            message={state.message}
            onRetry={() => setAttempt((value) => value + 1)}
          />
        ) : (
          <CandidatesTable
            query={query}
            offset={offset}
            limit={PAGE_SIZE}
            candidates={state.kind === "ready" ? state.candidates : null}
            onPage={(nextOffset) => router.push(hrefFor("", nextOffset))}
          />
        )}
      </div>
    </AppShell>
  );
}
