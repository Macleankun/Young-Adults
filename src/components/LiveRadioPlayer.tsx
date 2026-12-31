"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Maximize2, Minimize2, Play, Radio, Volume2, X } from "lucide-react";

const VIDEO_ID = "Rb9sR78_zLU";
const STREAM_TITLE = "Charles Stanley Radio · 24/7 Live";
const STREAM_CHANNEL = "In Touch Ministries";
const THUMBNAIL_URL = `https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`;

export default function LiveRadioPlayer({
  variant = "dark",
}: {
  variant?: "dark" | "light";
}) {
  const [playerState, setPlayerState] = useState<"closed" | "modal" | "mini">(
    "closed"
  );
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleGlobalOpen = () => setPlayerState("modal");
    window.addEventListener("open-live-radio", handleGlobalOpen);
    return () =>
      window.removeEventListener("open-live-radio", handleGlobalOpen);
  }, []);

  useEffect(() => {
    if (playerState !== "modal") return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPlayerState("closed");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [playerState]);

  const isPlaying = playerState !== "closed";
  const embedSrc = `https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
  const isDark = variant === "dark";

  return (
    <>
      {/* 24/7 Live Radio Trigger Card (does NOT autoplay muted on load) */}
      <button
        type="button"
        onClick={() => setPlayerState("modal")}
        className={`group flex w-full flex-col overflow-hidden text-left transition ${
          isDark
            ? "border border-white/15 bg-[#161922] hover:border-[#DC3F27]"
            : "editorial-card editorial-card-interactive"
        }`}
        aria-label="Open 24/7 Live Radio pop-up player"
      >
        {/* Crisp 16:9 Thumbnail Stage */}
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          <img
            src={THUMBNAIL_URL}
            alt={STREAM_TITLE}
            className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.04] group-hover:opacity-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

          {/* Live Indicator */}
          <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 bg-[#DC3F27] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            24/7 Live
          </span>

          {/* Centered Play Button */}
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#DC3F27] text-white shadow-2xl transition duration-200 group-hover:scale-110">
              <Play className="ml-0.5 h-6 w-6 fill-current" />
            </span>
          </span>
        </div>

        {/* Copy Row */}
        <div className="flex flex-1 flex-col justify-between gap-3 p-5 sm:p-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F27D63]">
                <Radio className="h-3.5 w-3.5" />
                Always-On Christian Radio
              </span>
              {isPlaying && (
                <span className="inline-flex items-center gap-1 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  <Volume2 className="h-3 w-3" />
                  Playing
                </span>
              )}
            </div>
            <h3
              className={`font-display text-2xl font-extrabold uppercase italic leading-tight tracking-[0.02em] transition ${
                isDark
                  ? "text-white group-hover:text-[#F27D63]"
                  : "text-ink group-hover:text-copper"
              }`}
            >
              {STREAM_TITLE}
            </h3>
            <p
              className={`text-sm leading-relaxed ${
                isDark ? "text-white/65" : "text-[#52555D]"
              }`}
            >
              {STREAM_CHANNEL}. Click anytime to open the pop-up player right
              here with sound, without leaving the site.
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-2 pt-2 text-xs font-bold uppercase tracking-[0.12em] ${
              isDark ? "text-white" : "text-ink"
            }`}
          >
            <span>
              {isPlaying ? "Reopen Live Player" : "Watch & Listen In-Site"}
            </span>
            <Play className="h-3.5 w-3.5 fill-current text-[#DC3F27]" />
          </span>
        </div>
      </button>

      {/* Portaled In-Site Pop-Up Player (Modal or Floating Mini-Player) */}
      {mounted &&
        isPlaying &&
        createPortal(
          <div
            className={
              playerState === "modal"
                ? "animate-backdrop-fade fixed inset-0 z-[140] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
                : "animate-modal-pop fixed bottom-4 right-4 z-[140] w-[320px] max-w-[calc(100vw-2rem)] sm:w-[370px]"
            }
            role="dialog"
            aria-modal={playerState === "modal"}
            aria-label={STREAM_TITLE}
            onClick={
              playerState === "modal"
                ? (e) => {
                    if (e.target === e.currentTarget) {
                      setPlayerState("closed");
                    }
                  }
                : undefined
            }
          >
            <div
              className={`animate-modal-pop w-full overflow-hidden border border-white/15 bg-[#0A0B0E] text-white shadow-2xl transition-all duration-300 ${
                playerState === "modal" ? "max-w-4xl" : ""
              }`}
            >
              {/* Player Header Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex shrink-0 items-center gap-1.5 bg-[#DC3F27] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                    Live
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-display text-base font-bold uppercase tracking-wide text-white">
                      {STREAM_TITLE}
                    </div>
                    {playerState === "modal" && (
                      <div className="truncate text-xs text-white/60">
                        {STREAM_CHANNEL} · Streaming inside Lilongwe Central SDA
                        Young Adults
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setPlayerState(
                        playerState === "modal" ? "mini" : "modal"
                      )
                    }
                    className="inline-flex h-8 items-center gap-1.5 border border-white/15 bg-white/5 px-2.5 text-xs font-semibold text-white transition hover:bg-white/15"
                    title={
                      playerState === "modal"
                        ? "Minimize to corner while browsing"
                        : "Expand player"
                    }
                  >
                    {playerState === "modal" ? (
                      <>
                        <Minimize2 className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Mini Player</span>
                      </>
                    ) : (
                      <Maximize2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlayerState("closed")}
                    className="inline-flex h-8 w-8 items-center justify-center border border-white/15 bg-white/5 text-white transition hover:bg-[#DC3F27]"
                    aria-label="Close live player"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Persistent 16:9 YouTube Embed */}
              <div className="relative aspect-video w-full bg-black">
                <iframe
                  src={embedSrc}
                  title={STREAM_TITLE}
                  className="h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>

              {playerState === "modal" && (
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#111318] px-4 py-2.5 text-xs text-white/70">
                  <span className="inline-flex items-center gap-1.5">
                    <Volume2 className="h-3.5 w-3.5 text-[#DC3F27]" />
                    Tip: Click &ldquo;Mini Player&rdquo; to keep listening while
                    scrolling the site.
                  </span>
                  <button
                    type="button"
                    onClick={() => setPlayerState("closed")}
                    className="font-semibold text-white underline underline-offset-4 hover:text-[#DC3F27]"
                  >
                    Close Player
                  </button>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
