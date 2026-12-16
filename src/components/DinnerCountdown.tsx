"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { DINNER_META } from "@/data/site";

interface TimeLeft {
  status: "upcoming" | "live" | "ended";
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTimeLeft(): TimeLeft {
  const now = Date.now();
  const start = new Date(DINNER_META.startIso).getTime();
  const end = new Date(DINNER_META.endIso).getTime();

  if (now >= end) {
    return { status: "ended", days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  if (now >= start) {
    return { status: "live", days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diff = Math.max(0, start - now);
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);
  return { status: "upcoming", days, hours, minutes, seconds };
}

export function DinnerCountdown() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTimeLeft(computeTimeLeft());
    const id = window.setInterval(() => setTimeLeft(computeTimeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!timeLeft) {
    return (
      <div className="h-[78px] animate-pulse rounded-xl border border-hairline bg-well" />
    );
  }

  if (timeLeft.status === "ended") {
    return (
      <div className="rounded-xl border border-emerald-700/20 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
        Thank you for celebrating with us! Check back soon for the official photo
        album.
      </div>
    );
  }

  if (timeLeft.status === "live") {
    return (
      <div className="rounded-xl border border-[#7A1624]/25 bg-[#7A1624]/5 px-4 py-3 text-sm font-bold text-[#7A1624]">
        Happening Tonight at Edge Water Court, Area 47
      </div>
    );
  }

  const blocks = [
    { label: "Days", value: timeLeft.days },
    { label: "Hours", value: timeLeft.hours },
    { label: "Mins", value: timeLeft.minutes },
    { label: "Secs", value: timeLeft.seconds },
  ];

  return (
    <div className="rounded-xl border border-hairline bg-white p-3.5">
      <div className="mb-2.5 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#7A1624]">
        <Clock className="h-3.5 w-3.5" />
        <span>Countdown · 6:00 PM CAT</span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {blocks.map((b) => (
          <div
            key={b.label}
            className="rounded-lg border border-hairline bg-paper py-2 text-center"
          >
            <div className="font-mono text-lg font-bold tabular-nums text-ink sm:text-xl">
              {String(b.value).padStart(2, "0")}
            </div>
            <div className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#7A7E87]">
              {b.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
