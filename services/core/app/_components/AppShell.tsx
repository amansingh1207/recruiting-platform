"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  clearSession,
  currentPath,
  loginPath,
  readSession,
  TOKEN_KEY,
  type Session,
} from "../_lib/session";
import { Loading } from "./Feedback";
import { Rail } from "./Rail";
import { TopBar, type Crumb } from "./TopBar";
import styles from "./AppShell.module.css";

export function AppShell({
  breadcrumb,
  actions,
  onSignOut,
  children,
}: {
  breadcrumb?: Crumb[];
  actions?: ReactNode;
  onSignOut?: () => void;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const wasOpen = useRef(false);

  useEffect(() => {
    const check = () => {
      const current = readSession();
      setSession(current);
      // A real navigation, not router.replace: a page restored from the
      // back/forward cache can have a frozen router, and the guard must win.
      if (!current) window.location.replace(loginPath(currentPath()));
    };

    check();

    const onPageShow = () => check();
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === TOKEN_KEY) check();
    };

    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("storage", onStorage);
    };
  }, [pathname]);

  function handleSignOut() {
    clearSession();
    setSession(null);
    if (onSignOut) {
      onSignOut();
      return;
    }
    window.location.replace("/login");
  }

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  useEffect(() => {
    if (drawerOpen) {
      wasOpen.current = true;
      document.querySelector<HTMLButtonElement>('[aria-label="Close navigation"]')?.focus();
    } else if (wasOpen.current) {
      wasOpen.current = false;
      document.querySelector<HTMLButtonElement>('button[aria-controls="app-rail"]')?.focus();
    }
  }, [drawerOpen]);

  if (!session) {
    return (
      <div className={styles.splash}>
        <Loading label="Loading workspace" />
      </div>
    );
  }

  return (
    <>
      <a className={styles.skipLink} href="#main">
        Skip to content
      </a>
      <div className={styles.shell}>
        <Rail
          session={session}
          pathname={pathname}
          open={drawerOpen}
          onNavigate={() => setDrawerOpen(false)}
          onSignOut={handleSignOut}
          onClose={() => setDrawerOpen(false)}
        />
        {drawerOpen ? (
          <div
            className={styles.backdrop}
            aria-hidden="true"
            onClick={() => setDrawerOpen(false)}
          />
        ) : null}
        <div className={styles.content}>
          <TopBar
            crumbs={breadcrumb}
            actions={actions}
            onMenu={() => setDrawerOpen((value) => !value)}
            menuOpen={drawerOpen}
          />
          <main id="main" className={styles.main}>
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
