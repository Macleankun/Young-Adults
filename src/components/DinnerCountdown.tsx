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
      <div className="h-[74px] animate-pulse rounded-xl border border-white/10 bg-white/5" />
    );
  }

  if (timeLeft.status === "ended") {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-300">
        Thank you for celebrating with us! Check back soon for the official photo
        album.
      </div>
    );
  }

  if (timeLeft.status === "live") {
    return (
      <div className="rounded-xl border border-gold-light/40 bg-gold-light/15 px-4 py-3 text-sm font-bold text-gold-light">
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
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
      <div className="mb-2.5 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-gold-light">
        <Clock className="h-3.5 w-3.5" />
        <span>Countdown · 6:00 PM CAT</span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {blocks.map((b) => (
          <div
            key={b.label}
            className="rounded-lg border border-white/10 bg-black/40 py-2 text-center"
          >
            <div className="font-mono text-lg font-bold tabular-nums text-white sm:text-xl">
              {String(b.value).padStart(2, "0")}
            </div>
            <div className="text-[10px] font-medium uppercase tracking-[0.1em] text-neutral-400">
              {b.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
