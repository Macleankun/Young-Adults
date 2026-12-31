"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  BatteryLow,
  Flame,
  HandHeart,
  Heart,
  Send,
  Sparkles,
  Sun,
} from "lucide-react";
import type { CheckInEntry, CheckInMood } from "@/lib/storage";
import { useUI } from "./ToastProvider";

const MOODS: {
  id: CheckInMood;
  label: string;
  accent: string;
  chipActive: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "grateful",
    label: "Grateful",
    accent: "text-[#F2A154]",
    chipActive: "border-[#F2A154] bg-[#F2A154]/20 text-[#F2A154]",
    Icon: Heart,
  },
  {
    id: "need-peace",
    label: "Need Peace",
    accent: "text-sky-300",
    chipActive: "border-sky-400 bg-sky-400/20 text-sky-200",
    Icon: HandHeart,
  },
  {
    id: "locked-in",
    label: "Locked In",
    accent: "text-emerald-300",
    chipActive: "border-emerald-400 bg-emerald-400/20 text-emerald-200",
    Icon: Flame,
  },
  {
    id: "exhausted",
    label: "Exhausted",
    accent: "text-rose-300",
    chipActive: "border-rose-400 bg-rose-400/20 text-rose-200",
    Icon: BatteryLow,
  },
  {
    id: "excited",
    label: "Excited for Sabbath",
    accent: "text-amber-300",
    chipActive: "border-amber-400 bg-amber-400/20 text-amber-200",
    Icon: Sun,
  },
];

interface SabbathCheckInProps {
  initialCheckIns: CheckInEntry[];
  weekKey: string;
  variant?: "dark" | "paper";
}

export function SabbathCheckIn({
  initialCheckIns,
  weekKey,
  variant = "dark",
}: SabbathCheckInProps) {
  const { showToast } = useUI();
  const [entries, setEntries] = useState<CheckInEntry[]>(initialCheckIns);
  const [selectedMood, setSelectedMood] = useState<CheckInMood | null>(null);
  const [authorName, setAuthorName] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkedInThisWeek, setCheckedInThisWeek] = useState(false);

  const storageKey = `ya_checkin_${weekKey}`;

  useEffect(() => {
    try {
      if (window.localStorage.getItem(storageKey) === "1") {
        setCheckedInThisWeek(true);
      }
    } catch {
      // ignore
    }
  }, [storageKey]);

  // Auto-refresh live check-ins every 30s while the tab is active
  useEffect(() => {
    const interval = window.setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/checkin", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { checkIns?: CheckInEntry[] };
        if (Array.isArray(data.checkIns)) {
          setEntries(data.checkIns);
        }
      } catch {
        // ignore background poll error
      }
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedMood || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood: selectedMood,
          authorName: authorName.trim() || null,
          note: note.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not save check-in.", "amber");
        return;
      }
      setEntries((prev) => [data.entry as CheckInEntry, ...prev]);
      setCheckedInThisWeek(true);
      setNote("");
      setAuthorName("");
      setSelectedMood(null);
      try {
        window.localStorage.setItem(storageKey, "1");
      } catch {
        // ignore
      }
      showToast("Thanks for checking in with the family!", "success");
    } catch {
      showToast("Network error while checking in.", "amber");
    } finally {
      setSubmitting(false);
    }
  }

  const isDark = variant === "dark";

  return (
    <section
      className={
        isDark
          ? "w-full border-t border-white/10 bg-[#0A0B0E] py-14 text-white sm:py-16"
          : "w-full border-b border-[#DDD5C9] bg-[#14161D] py-12 text-white"
      }
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left 5 Cols: Quick Check-In Selector */}
          <div className="space-y-4 lg:col-span-5">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F2A154]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Sabbath Week Pulse</span>
              </p>
              <h2 className="font-display mt-1 text-3xl font-extrabold uppercase italic tracking-[0.02em] text-white sm:text-4xl">
                How Is Your Week Going?
              </h2>
              <p className="mt-1.5 text-sm text-white/60">
                Drop a one-tap check-in so the group knows how to encourage and
                pray for each other heading into Sabbath.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => {
                const active = selectedMood === m.id;
                const Icon = m.Icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMood(m.id)}
                    className={`inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-bold uppercase tracking-[0.08em] transition ${
                      active
                        ? m.chipActive
                        : "border-white/15 bg-white/[0.04] text-white/75 hover:border-white/40 hover:text-white"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {selectedMood && (
              <form
                onSubmit={(e) => void handleSubmit(e)}
                className="animate-pan-content space-y-2.5 border-l-2 border-[#F2A154] bg-white/[0.04] p-4"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    maxLength={36}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="First name (optional)"
                    className="w-full border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#F2A154] focus:outline-none"
                  />
                  <input
                    type="text"
                    maxLength={90}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Quick 5-word note (optional)..."
                    className="w-full border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#F2A154] focus:outline-none"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-white/45">
                    Visible to the fellowship this week
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-copper inline-flex h-9 items-center gap-1.5 px-4 text-xs font-bold uppercase tracking-[0.1em] disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{submitting ? "Posting..." : "Check In"}</span>
                  </button>
                </div>
              </form>
            )}

            {checkedInThisWeek && !selectedMood && (
              <p className="text-xs font-semibold text-[#F2A154]">
                You checked in this week. Tap any mood above if your week shifts!
              </p>
            )}
          </div>

          {/* Right 7 Cols: Live Peer Check-In Stream */}
          <div className="space-y-3 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/50">
              <span>Live Check-Ins ({entries.length})</span>
              <Link
                href="/prayer"
                className="text-[#F2A154] transition hover:text-white"
              >
                Pray for Someone →
              </Link>
            </div>

            {entries.length === 0 ? (
              <div className="border border-dashed border-white/15 px-5 py-8 text-center">
                <p className="font-serif text-base italic text-white/60">
                  Tap a mood on the left to start this week&apos;s check-in
                  pulse.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {entries.slice(0, 6).map((item) => {
                  const moodMeta =
                    MOODS.find((m) => m.id === item.mood) || MOODS[0];
                  const MoodIcon = moodMeta.Icon;
                  return (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 border border-white/10 bg-[#14161D] px-4 py-3.5"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.12em]">
                          <span
                            className={`inline-flex items-center gap-1 ${moodMeta.accent}`}
                          >
                            <MoodIcon className="h-3 w-3" />
                            {moodMeta.label}
                          </span>
                          <span className="text-white/25">·</span>
                          <span className="truncate text-white/60">
                            {item.authorName || "Anonymous"}
                          </span>
                        </div>
                        {item.note && (
                          <p className="text-sm text-white/85">
                            &ldquo;{item.note}&rdquo;
                          </p>
                        )}
                      </div>
                      {(item.mood === "need-peace" ||
                        item.mood === "exhausted") && (
                        <Link
                          href="/prayer"
                          className="shrink-0 border border-[#F2A154]/35 bg-[#F2A154]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#F2A154] transition hover:bg-[#F2A154] hover:text-[#0A0B0E]"
                        >
                          Pray
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
