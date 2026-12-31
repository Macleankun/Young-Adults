"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Sun, Sunset } from "lucide-react";

const LILONGWE_LAT = -13.9626;
const LILONGWE_LON = 33.7741;
const CAT_OFFSET_MINUTES = 120; // Malawi Central Africa Time (UTC+2)
const DEG = Math.PI / 180;

/**
 * Computes official astronomical sunset UTC timestamp (ms) for Lilongwe, Malawi
 * on a given CAT calendar date (year, monthIndex 0-11, day 1-31).
 */
function getLilongweSunsetUtcMs(
  year: number,
  monthIndex: number,
  day: number
): number {
  const startOfYear = Date.UTC(year, 0, 0);
  const currentUtcMidnight = Date.UTC(year, monthIndex, day);
  const dayOfYear = Math.floor((currentUtcMidnight - startOfYear) / 86_400_000);

  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1 + 0.25);
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const latRad = LILONGWE_LAT * DEG;
  const cosHa =
    Math.cos(90.833 * DEG) / (Math.cos(latRad) * Math.cos(decl)) -
    Math.tan(latRad) * Math.tan(decl);
  const haDeg = Math.acos(Math.max(-1, Math.min(1, cosHa))) / DEG;

  const sunsetUtcMinutes = 720 - 4 * LILONGWE_LON - eqTime + 4 * haDeg;
  return currentUtcMidnight + Math.round(sunsetUtcMinutes * 60_000);
}

function formatCatTime(utcMs: number): string {
  const cat = new Date(utcMs + CAT_OFFSET_MINUTES * 60_000);
  const hh = String(cat.getUTCHours()).padStart(2, "0");
  const mm = String(cat.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm} CAT`;
}

interface SabbathState {
  isSabbath: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  sunsetLabel: string;
}

function computeLilongweSabbathState(nowMs: number): SabbathState {
  // Determine today's calendar date in Lilongwe (CAT = UTC+2)
  const catNow = new Date(nowMs + CAT_OFFSET_MINUTES * 60_000);
  const y = catNow.getUTCFullYear();
  const m = catNow.getUTCMonth();
  const d = catNow.getUTCDate();
  const dow = catNow.getUTCDay(); // 0=Sun .. 5=Fri, 6=Sat

  // Compute this week's Friday & Saturday calendar dates in CAT
  const diffToFri = (5 - dow + 7) % 7;
  // If today is Saturday (dow === 6), the active Friday was yesterday (-1 day)
  const friOffset = dow === 6 ? -1 : diffToFri;

  const friDate = new Date(Date.UTC(y, m, d + friOffset));
  const satDate = new Date(Date.UTC(y, m, d + friOffset + 1));

  let friSunsetMs = getLilongweSunsetUtcMs(
    friDate.getUTCFullYear(),
    friDate.getUTCMonth(),
    friDate.getUTCDate()
  );
  let satSunsetMs = getLilongweSunsetUtcMs(
    satDate.getUTCFullYear(),
    satDate.getUTCMonth(),
    satDate.getUTCDate()
  );

  // If Saturday sunset has already passed, roll forward 7 days to next Friday
  if (nowMs >= satSunsetMs) {
    const nextFri = new Date(Date.UTC(y, m, d + friOffset + 7));
    const nextSat = new Date(Date.UTC(y, m, d + friOffset + 8));
    friSunsetMs = getLilongweSunsetUtcMs(
      nextFri.getUTCFullYear(),
      nextFri.getUTCMonth(),
      nextFri.getUTCDate()
    );
    satSunsetMs = getLilongweSunsetUtcMs(
      nextSat.getUTCFullYear(),
      nextSat.getUTCMonth(),
      nextSat.getUTCDate()
    );
  }

  const isSabbath = nowMs >= friSunsetMs && nowMs < satSunsetMs;
  const targetMs = isSabbath ? satSunsetMs : friSunsetMs;
  const remainingSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));

  const days = Math.floor(remainingSec / 86400);
  const hours = Math.floor((remainingSec % 86400) / 3600);
  const minutes = Math.floor((remainingSec % 3600) / 60);
  const seconds = remainingSec % 60;

  return {
    isSabbath,
    days,
    hours,
    minutes,
    seconds,
    sunsetLabel: formatCatTime(targetMs),
  };
}

export function SabbathCountdownStrip({
  variant = "bar",
}: {
  variant?: "bar" | "pill";
}) {
  const [state, setState] = useState<SabbathState | null>(null);

  useEffect(() => {
    const update = () => setState(computeLilongweSabbathState(Date.now()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (variant === "pill") {
    if (!state) return null;
    return (
      <div className="inline-flex flex-wrap items-center gap-2 border border-[#F2A154]/30 bg-[#14161D] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white/90">
        {state.isSabbath ? (
          <>
            <Sparkles className="h-3.5 w-3.5 text-[#F2A154]" />
            <span className="text-[#F2A154]">Happy Sabbath!</span>
            <span className="text-white/30">·</span>
            <span className="tabular-nums text-white/75">
              Sunset in {state.hours}h {String(state.minutes).padStart(2, "0")}m
              ({state.sunsetLabel})
            </span>
          </>
        ) : (
          <>
            <Sunset className="h-3.5 w-3.5 text-[#F2A154]" />
            <span className="text-[#F2A154]">Lilongwe Sabbath</span>
            <span className="text-white/30">·</span>
            <span className="tabular-nums text-white/85">
              {state.days > 0 ? `${state.days}d ` : ""}
              {state.hours}h {String(state.minutes).padStart(2, "0")}m
            </span>
            <span className="hidden text-white/45 sm:inline">
              (Fri {state.sunsetLabel})
            </span>
          </>
        )}
      </div>
    );
  }

  return (
    <section
      aria-label="Lilongwe Sabbath Sunset Countdown"
      className="w-full border-y border-white/10 bg-[#0E1015] text-white"
    >
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F2A154]">
            {state?.isSabbath ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Sunset className="h-3.5 w-3.5" />
            )}
            <span>
              {state?.isSabbath
                ? "Happy Sabbath · Lilongwe"
                : "Sabbath Sunset · Lilongwe"}
            </span>
          </span>

          <span className="hidden text-white/25 sm:inline">|</span>

          {state ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-white/65">
                {state.isSabbath ? "Sabbath closes in" : "Sabbath begins in"}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tabular-nums text-white">
                {state.days > 0 && (
                  <span className="border border-white/15 bg-white/5 px-1.5 py-0.5 text-[#F2A154]">
                    {state.days}d
                  </span>
                )}
                <span className="border border-white/15 bg-white/5 px-1.5 py-0.5">
                  {String(state.hours).padStart(2, "0")}h
                </span>
                <span className="border border-white/15 bg-white/5 px-1.5 py-0.5">
                  {String(state.minutes).padStart(2, "0")}m
                </span>
                <span className="border border-white/15 bg-white/5 px-1.5 py-0.5 text-white/75">
                  {String(state.seconds).padStart(2, "0")}s
                </span>
              </span>
              <span className="text-[11px] font-medium text-white/45">
                ({state.isSabbath ? "Sat" : "Fri"} sunset ~{state.sunsetLabel})
              </span>
            </div>
          ) : (
            <span className="text-white/50">
              Calculating Lilongwe sunset...
            </span>
          )}
        </div>

        <Link
          href="/sabbath-school"
          className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F2A154] transition hover:text-white"
        >
          <span>Prepare With Today&apos;s Lesson</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}
