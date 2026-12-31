"use client";

import { useEffect, useState } from "react";
import { Check, UserPlus, Users } from "lucide-react";
import type { SabbathRsvpSummary } from "@/lib/storage";
import { useUI } from "./ToastProvider";

interface SabbathRsvpStripProps {
  initialSummary: SabbathRsvpSummary;
}

export function SabbathRsvpStrip({ initialSummary }: SabbathRsvpStripProps) {
  const { showToast } = useUI();
  const [summary, setSummary] = useState<SabbathRsvpSummary>(initialSummary);
  const [myChoice, setMyChoice] = useState<1 | 2 | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const storageKey = `ya_sabbath_rsvp_${initialSummary.weekKey}`;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved === "1" || saved === "2") {
        setMyChoice(Number(saved) as 1 | 2);
      }
    } catch {
      // ignore
    }
  }, [storageKey]);

  // Auto-refresh live headcount every 30s while the tab is active
  useEffect(() => {
    const interval = window.setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/rsvp", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as SabbathRsvpSummary;
        if (typeof data.totalAttendees === "number") {
          setSummary(data);
        }
      } catch {
        // ignore background poll error
      }
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  async function handleRsvp(guests: 1 | 2) {
    if (myChoice !== null || submitting) return;
    setSubmitting(true);
    setMyChoice(guests);
    setSummary((prev) => ({
      ...prev,
      totalAttendees: prev.totalAttendees + guests,
      rsvpCount: prev.rsvpCount + 1,
      bringingFriends: prev.bringingFriends + (guests === 2 ? 1 : 0),
    }));

    try {
      window.localStorage.setItem(storageKey, String(guests));
    } catch {
      // ignore
    }

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guests }),
      });
      if (res.ok) {
        const updated = (await res.json()) as SabbathRsvpSummary;
        setSummary(updated);
      }
      showToast(
        guests === 2
          ? "See you and your friend at Area 14 this Sabbath!"
          : "Counted you in! See you at Area 14 this Sabbath.",
        "success"
      );
    } catch {
      // optimistic UI already shown
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-4 flex w-full max-w-xl flex-col items-center gap-3 border border-white/15 bg-black/45 px-5 py-4 backdrop-blur-md">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#F2A154]">
        <Users className="h-4 w-4" />
        <span className="tabular-nums">
          {summary.totalAttendees === 0
            ? "Be the first to check in for this Sabbath at Area 14"
            : `${summary.totalAttendees} ${
                summary.totalAttendees === 1 ? "young adult" : "young adults"
              } planning to be at Area 14 this Sabbath`}
        </span>
      </div>

      {myChoice !== null ? (
        <div className="inline-flex items-center gap-2 rounded-full border border-[#F2A154]/45 bg-[#F2A154]/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[#F2A154]">
          <Check className="h-3.5 w-3.5" />
          <span>
            {myChoice === 2
              ? "You're In + Bringing a Friend!"
              : "You're In for This Sabbath!"}
          </span>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleRsvp(1)}
            className="btn-copper inline-flex h-10 items-center gap-2 px-5 text-xs font-bold uppercase tracking-[0.12em] disabled:opacity-60"
          >
            <Check className="h-3.5 w-3.5" />
            <span>I&apos;m Coming This Sabbath</span>
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleRsvp(2)}
            className="inline-flex h-10 items-center gap-2 border border-[#F2A154]/50 bg-[#F2A154]/10 px-4 text-xs font-bold uppercase tracking-[0.12em] text-[#F2A154] transition hover:bg-[#F2A154] hover:text-[#0A0B0E] disabled:opacity-60"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>+ Bringing a Friend</span>
          </button>
        </div>
      )}
    </div>
  );
}
