"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Sunset } from "lucide-react";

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
  /** 0 -> 1 progress through the 6-day countdown (or 24h Sabbath window) */
  arcProgress: number;
}

function computeLilongweSabbathState(nowMs: number): SabbathState {
  const catNow = new Date(nowMs + CAT_OFFSET_MINUTES * 60_000);
  const y = catNow.getUTCFullYear();
  const m = catNow.getUTCMonth();
  const d = catNow.getUTCDate();
  const dow = catNow.getUTCDay(); // 0=Sun .. 5=Fri, 6=Sat

  const diffToFri = (5 - dow + 7) % 7;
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

  const windowSec = isSabbath ? 86400 : 6 * 86400;
  const arcProgress = Math.max(
    0.06,
    Math.min(0.95, 1 - remainingSec / windowSec)
  );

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
    arcProgress,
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

  // Compute live position of the sun along a graceful semi-circular horizon arc
  // Arc center (130, 86), radius X = 104, radius Y = 64; angle PI (left) -> 0 (right sunset)
  const p = state?.arcProgress ?? 0.65;
  const angle = Math.PI * (1 - p);
  const sunX = 130 + 104 * Math.cos(angle);
  const sunY = 86 - 64 * Math.sin(angle);

  return (
    <section
      aria-label="Lilongwe Sabbath Sunset Countdown"
      className="relative w-full overflow-hidden border-y border-white/10 bg-[#090A0F] text-white"
    >
      {/* Living Sunset Horizon Atmosphere Behind the Band */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: state?.isSabbath
            ? "radial-gradient(ellipse 60% 95% at 22% 100%, rgba(242,161,84,0.22) 0%, rgba(184,40,30,0.12) 40%, transparent 72%)"
            : "radial-gradient(ellipse 55% 110% at 22% 100%, rgba(242,161,84,0.26) 0%, rgba(184,40,30,0.16) 38%, transparent 72%)",
        }}
      />

      {/* Full-Width Subtle Drifting Twilight Clouds + Distant Hills Silhouette */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 110"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-full w-full opacity-55"
      >
        <g className="sunset-cloud-drift" opacity="0.22">
          <ellipse cx="420" cy="28" rx="95" ry="11" fill="#F2A154" />
          <ellipse cx="890" cy="34" rx="120" ry="10" fill="#B8281E" />
        </g>
        <circle cx="520" cy="18" r="1.1" fill="#F6F2EB" className="lofi-twinkle" />
        <circle
          cx="670"
          cy="24"
          r="1.3"
          fill="#F2A154"
          className="lofi-twinkle"
          style={{ animationDelay: "1.1s" }}
        />
        <circle
          cx="820"
          cy="15"
          r="1"
          fill="#F6F2EB"
          className="lofi-twinkle"
          style={{ animationDelay: "2.2s" }}
        />
        <path
          d="M0 110 L0 94 Q160 72 340 89 T740 85 T1200 92 L1200 110 Z"
          fill="#06070B"
        />
      </svg>

      <div className="relative z-10 mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-6 px-5 py-6 sm:px-8 lg:grid-cols-12">
        {/* LEFT (4 Cols): Animated Lilongwe Sun-Arc Horizon Visual */}
        <div className="flex items-center justify-center gap-4 lg:col-span-4 lg:justify-start">
          <div className="relative w-[220px] shrink-0 sm:w-[250px]">
            <svg
              viewBox="0 0 260 102"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-auto w-full overflow-visible"
              role="img"
              aria-label="Animated sun gliding toward the Lilongwe horizon for Sabbath sunset"
            >
              <defs>
                <radialGradient id="sabbathSunHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFF4D6" stopOpacity="0.95" />
                  <stop offset="45%" stopColor="#F2A154" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#B8281E" stopOpacity="0" />
                </radialGradient>
                <linearGradient
                  id="sabbathArcGrad"
                  x1="26"
                  y1="86"
                  x2="234"
                  y2="86"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#F2A154" stopOpacity="0.18" />
                  <stop offset="65%" stopColor="#F2A154" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#B8281E" stopOpacity="0.95" />
                </linearGradient>
              </defs>

              {/* Subtle twilight stars */}
              <circle cx="48" cy="24" r="1.1" fill="#F6F2EB" className="lofi-twinkle" />
              <circle
                cx="198"
                cy="20"
                r="1.3"
                fill="#F2A154"
                className="lofi-twinkle"
                style={{ animationDelay: "1.4s" }}
              />
              <circle
                cx="228"
                cy="40"
                r="1"
                fill="#F6F2EB"
                className="lofi-twinkle"
                style={{ animationDelay: "0.7s" }}
              />

              {/* Dashed Sky Trajectory Arc */}
              <path
                d="M26 86 A104 64 0 0 1 234 86"
                stroke="url(#sabbathArcGrad)"
                strokeWidth="1.6"
                strokeDasharray="3.5 4.5"
                strokeLinecap="round"
              />

              {/* Animated Sun / Sabbath Moon Gliding Along the Arc */}
              <g transform={`translate(${sunX.toFixed(1)}, ${sunY.toFixed(1)})`}>
                <circle
                  cx="0"
                  cy="0"
                  r="24"
                  fill="url(#sabbathSunHalo)"
                  className="sunset-orb-pulse"
                />
                {state?.isSabbath ? (
                  /* Glowing Sabbath Twilight Crescent */
                  <path
                    d="M4 -8C-2 -7.2 -5.5 -2 -4.2 3.2C-2.8 8.3 2.8 11 7.8 9.2C3 12.2 -3.6 10.2 -6.6 5C-9.4 -0.2 -7.4 -7.2 -2 -9.6C0 -10.4 2.2 -10.4 4 -9.8V-8Z"
                    fill="#FFF3D2"
                  />
                ) : (
                  /* Glowing Sunset Sun with Soft Rotating Rays */
                  <>
                    <g
                      className="sunset-rays-spin"
                      stroke="#F2A154"
                      strokeOpacity="0.65"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    >
                      <line x1="0" y1="-14" x2="0" y2="-18" />
                      <line x1="0" y1="14" x2="0" y2="18" />
                      <line x1="-14" y1="0" x2="-18" y2="0" />
                      <line x1="14" y1="0" x2="18" y2="0" />
                      <line x1="-10" y1="-10" x2="-12.5" y2="-12.5" />
                      <line x1="10" y1="-10" x2="12.5" y2="-12.5" />
                      <line x1="-10" y1="10" x2="-12.5" y2="12.5" />
                      <line x1="10" y1="10" x2="12.5" y2="12.5" />
                    </g>
                    <circle cx="0" cy="0" r="8.5" fill="#F2A154" />
                    <circle cx="-1.5" cy="-1.5" r="5" fill="#FFF4D6" />
                  </>
                )}
              </g>

              {/* Glowing Horizon Line & Lilongwe Hills + Acacia Tree Silhouette */}
              <line
                x1="10"
                y1="86"
                x2="250"
                y2="86"
                stroke="#F2A154"
                strokeOpacity="0.45"
                strokeWidth="1.2"
              />
              <path
                d="M10 98 L10 86 Q60 76 112 85 T210 82 L250 86 L250 98 Z"
                fill="#0D0E14"
              />
              {/* Tiny Acacia Tree Silhouette on Right Ridge */}
              <path
                d="M214 85 L215 73 M215 77 L210 73 M215 77 L220 73"
                stroke="#0D0E14"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <ellipse cx="215" cy="71" rx="11" ry="2.8" fill="#0D0E14" />
            </svg>
          </div>
        </div>

        {/* CENTER (5 Cols): Expressive Editorial Gradient Numerals (ZERO Box Blocks!) */}
        <div className="flex flex-col items-center text-center lg:col-span-5">
          <p className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#F2A154]">
            {state?.isSabbath ? (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Happy Sabbath · Lilongwe Sunset Closes In</span>
              </>
            ) : (
              <>
                <Sunset className="h-3.5 w-3.5" />
                <span>Lilongwe Sabbath Sunset Approaches</span>
              </>
            )}
          </p>

          {state ? (
            <div className="mt-2 flex items-baseline justify-center gap-4 sm:gap-6">
              {state.days > 0 && (
                <>
                  <div className="flex flex-col items-center">
                    <span className="font-display bg-gradient-to-b from-white via-[#FFE6C2] to-[#F2A154] bg-clip-text text-4xl font-extrabold italic leading-none tracking-tight text-transparent tabular-nums sm:text-5xl">
                      {state.days}
                    </span>
                    <span className="mt-1 text-[9.5px] font-bold uppercase tracking-[0.22em] text-white/45">
                      {state.days === 1 ? "Day" : "Days"}
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="h-7 w-px self-center bg-gradient-to-b from-transparent via-white/25 to-transparent"
                  />
                </>
              )}

              <div className="flex flex-col items-center">
                <span className="font-display bg-gradient-to-b from-white via-[#FFE6C2] to-[#F2A154] bg-clip-text text-4xl font-extrabold italic leading-none tracking-tight text-transparent tabular-nums sm:text-5xl">
                  {String(state.hours).padStart(2, "0")}
                </span>
                <span className="mt-1 text-[9.5px] font-bold uppercase tracking-[0.22em] text-white/45">
                  Hours
                </span>
              </div>

              <span
                aria-hidden="true"
                className="h-7 w-px self-center bg-gradient-to-b from-transparent via-white/25 to-transparent"
              />

              <div className="flex flex-col items-center">
                <span className="font-display bg-gradient-to-b from-white via-[#FFE6C2] to-[#F2A154] bg-clip-text text-4xl font-extrabold italic leading-none tracking-tight text-transparent tabular-nums sm:text-5xl">
                  {String(state.minutes).padStart(2, "0")}
                </span>
                <span className="mt-1 text-[9.5px] font-bold uppercase tracking-[0.22em] text-white/45">
                  Min
                </span>
              </div>

              <span
                aria-hidden="true"
                className="h-7 w-px self-center bg-gradient-to-b from-transparent via-white/25 to-transparent"
              />

              <div className="flex flex-col items-center">
                <span className="font-display bg-gradient-to-b from-white/90 via-[#F2A154] to-[#B8281E] bg-clip-text text-4xl font-extrabold italic leading-none tracking-tight text-transparent tabular-nums sm:text-5xl">
                  {String(state.seconds).padStart(2, "0")}
                </span>
                <span className="mt-1 text-[9.5px] font-bold uppercase tracking-[0.22em] text-white/45">
                  Sec
                </span>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-xs tracking-wider text-white/45">
              Calculating Lilongwe sunset...
            </p>
          )}

          {/* Sleek Glowing Horizon Progress Beam */}
          <div className="mt-3.5 h-[2px] w-full max-w-[280px] overflow-hidden bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-[#B8281E] via-[#F2A154] to-[#FFF2D6] transition-all duration-1000"
              style={{ width: `${Math.round(p * 100)}%` }}
            />
          </div>
        </div>

        {/* RIGHT (3 Cols): Sunset Time & Direct Study CTA */}
        <div className="flex flex-col items-center gap-2 text-center lg:col-span-3 lg:items-end lg:text-right">
          {state && (
            <p className="text-xs font-medium text-white/60">
              {state.isSabbath ? "Saturday sunset" : "Friday sunset"} ·{" "}
              <span className="font-semibold text-[#F2A154]">
                ~{state.sunsetLabel}
              </span>
            </p>
          )}
          <Link
            href="/sabbath-school"
            className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-white transition hover:text-[#F2A154]"
          >
            <span>Prepare With Today&apos;s Lesson</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#B8281E]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
