"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const SESSION_KEY = "ya_visit_session_id_v1";

function getSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const created =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `s_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return `s_${Date.now()}`;
  }
}

function sendVisitBeacon(path: string, durationSeconds: number): void {
  if (!path || path.startsWith("/admin")) return;
  const payload = JSON.stringify({
    sessionId: getSessionId(),
    path,
    durationSeconds: Math.max(1, Math.min(7200, Math.round(durationSeconds))),
  });

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/visits", blob)) return;
    }
    void fetch("/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Tracking must never affect navigation
  }
}

export function PageVisitTracker() {
  const pathname = usePathname();
  const activePathRef = useRef<string | null>(null);
  const accumulatedMsRef = useRef<number>(0);
  const visibleSinceRef = useRef<number | null>(null);
  const flushedForCurrentRef = useRef<boolean>(false);

  useEffect(() => {
    // Flush previous route before switching to new route
    const flushCurrent = () => {
      const prevPath = activePathRef.current;
      if (!prevPath || prevPath.startsWith("/admin") || flushedForCurrentRef.current) {
        return;
      }
      let totalMs = accumulatedMsRef.current;
      if (visibleSinceRef.current !== null) {
        totalMs += Date.now() - visibleSinceRef.current;
      }
      const secs = Math.round(totalMs / 1000);
      if (secs >= 1) {
        flushedForCurrentRef.current = true;
        sendVisitBeacon(prevPath, secs);
      }
    };

    flushCurrent();

    // Start tracking the new pathname
    activePathRef.current = pathname;
    accumulatedMsRef.current = 0;
    flushedForCurrentRef.current = false;
    visibleSinceRef.current =
      document.visibilityState === "visible" ? Date.now() : null;

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        if (visibleSinceRef.current !== null) {
          accumulatedMsRef.current += Date.now() - visibleSinceRef.current;
          visibleSinceRef.current = null;
        }
        // Flush accumulated active time when user switches browser tabs / locks phone
        const currentPath = activePathRef.current;
        const secs = Math.round(accumulatedMsRef.current / 1000);
        if (currentPath && !currentPath.startsWith("/admin") && secs >= 1) {
          sendVisitBeacon(currentPath, secs);
          accumulatedMsRef.current = 0;
        }
      } else {
        visibleSinceRef.current = Date.now();
        flushedForCurrentRef.current = false;
      }
    };

    const handlePageHide = () => {
      flushCurrent();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [pathname]);

  return null;
}
