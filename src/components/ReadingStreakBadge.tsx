"use client";

import { useEffect, useState } from "react";
import { Flame } from "lucide-react";
import {
  STREAK_UPDATED_EVENT,
  getReadingStreak,
  type ReadingStreakState,
} from "@/lib/readingStreak";

interface ReadingStreakBadgeProps {
  variant?: "dark" | "light";
}

export function ReadingStreakBadge({
  variant = "dark",
}: ReadingStreakBadgeProps) {
  const [state, setState] = useState<ReadingStreakState | null>(null);

  useEffect(() => {
    const sync = () => setState(getReadingStreak());
    sync();
    window.addEventListener(STREAK_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(STREAK_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (!state) return null;

  const isDark = variant === "dark";
  const label =
    state.streak === 0
      ? "Start Your Daily Reading Streak"
      : `${state.streak} ${state.streak === 1 ? "Day" : "Days"} in the Word`;

  return (
    <div
      title={
        state.totalDays > 0
          ? `Private device streak · Best: ${state.longest} ${
              state.longest === 1 ? "day" : "days"
            } · Total study days: ${state.totalDays}`
          : "Private on-device devotional streak — read a lesson or chapter to start!"
      }
      className={`inline-flex items-center gap-2 border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] ${
        isDark
          ? state.activeToday
            ? "border-[#F2A154]/50 bg-[#F2A154]/15 text-[#F2A154]"
            : "border-white/15 bg-white/[0.05] text-white/75"
          : state.activeToday
            ? "border-[#B8281E]/40 bg-[#B8281E]/10 text-[#B8281E]"
            : "border-hairline bg-paper text-[#52555D]"
      }`}
    >
      <Flame
        className={`h-3.5 w-3.5 ${
          state.activeToday
            ? isDark
              ? "fill-[#F2A154] text-[#F2A154]"
              : "fill-[#B8281E] text-[#B8281E]"
            : "text-[#F2A154]/70"
        }`}
      />
      <span className="tabular-nums">{label}</span>
      {state.longest > 1 && (
        <span
          className={`hidden text-[10px] sm:inline ${
            isDark ? "text-white/45" : "text-[#6D7078]"
          }`}
        >
          · Best {state.longest}
        </span>
      )}
    </div>
  );
}
