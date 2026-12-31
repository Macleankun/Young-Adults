"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Maximize2, Minimize2, Play, Radio, Volume2, X } from "lucide-react";

const VIDEO_ID = "Rb9sR78_zLU";
const STREAM_TITLE = "Charles Stanley Radio · 24/7 Live";
const STREAM_CHANNEL = "In Touch Ministries";
const THUMBNAIL_URL = `https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`;

export default function LiveRadioPlayer() {
  const [playerState, setPlayerState] = useState<"closed" | "modal" | "mini">(
    "closed"
  );
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close modal with Escape key and lock background scroll when full modal is open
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

  return (
    <>
      {/* Front-Page 24/7 Live Radio Preview Card (does NOT autoplay on load) */}
      <button
        type="button"
        onClick={() => setPlayerState("modal")}
        className="editorial-card editorial-card-interactive group w-full overflow-hidden p-3.5 text-left sm:p-4"
        aria-label="Open 24/7 Live Radio pop-up player"
      >
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center">
          {/* Thumbnail preview with Play button & LIVE pill */}
          <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-[#102A3A] sm:w-44">
            <img
              src={THUMBNAIL_URL}
              alt={STREAM_TITLE}
              className="h-full w-full object-cover opacity-90 transition duration-300 group-hover:scale-[1.03] group-hover:opacity-100"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#102A3A]/80 via-[#102A3A]/20 to-transparent" />

            {/* Live indicator */}
            <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#102A3A]/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />
              24/7 Live
            </span>

            {/* Center Play Button */}
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-copper text-white shadow-lg transition duration-200 group-hover:scale-110">
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              </span>
            </span>
          </div>

          {/* Copy & Action */}
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-copper">
                <Radio className="h-3.5 w-3.5" />
                Always-On Christian Radio
              </span>
              {isPlaying && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                  <Volume2 className="h-3 w-3" />
                  Playing
                </span>
              )}
            </div>
            <h3 className="font-heading text-lg font-semibold leading-snug text-ink transition group-hover:text-copper">
              {STREAM_TITLE}
            </h3>
            <p className="text-xs leading-relaxed text-[#466070]">
              {STREAM_CHANNEL} · Click to open the pop-up player right here with
              sound.
            </p>
            <span className="inline-flex items-center gap-1.5 pt-0.5 text-xs font-semibold text-ink">
              <span>{isPlaying ? "Reopen Live Player" : "Watch & Listen Here"}</span>
              <Play className="h-3 w-3 fill-current text-copper" />
            </span>
          </div>
        </div>
      </button>

      {/* Portaled In-Site Pop-Up Player (Modal or Floating Mini-Player) */}
      {mounted &&
        isPlaying &&
        createPortal(
          <div
            className={
              playerState === "modal"
                ? "animate-backdrop-fade fixed inset-0 z-[140] flex items-center justify-center bg-[#0B1C27]/75 p-4 backdrop-blur-sm sm:p-6"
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
              className={`animate-modal-pop w-full overflow-hidden rounded-2xl border border-white/15 bg-[#102A3A] text-white shadow-2xl transition-all duration-300 ${
                playerState === "modal" ? "max-w-4xl" : ""
              }`}
            >
              {/* Player Header Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-red-500/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-red-200">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />
                    Live
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-heading text-sm font-semibold text-white sm:text-base">
                      {STREAM_TITLE}
                    </div>
                    {playerState === "modal" && (
                      <div className="truncate text-xs text-white/70">
                        {STREAM_CHANNEL} · Streaming live inside Lilongwe Central
                        SDA Young Adults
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
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white/10 px-2.5 text-xs font-medium text-white transition hover:bg-white/20"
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
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-red-500/80"
                    aria-label="Close live player"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Persistent 16:9 YouTube Embed (stays alive when switching modal <-> mini) */}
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
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0D2330] px-4 py-2.5 text-xs text-white/75">
                  <span className="inline-flex items-center gap-1.5">
                    <Volume2 className="h-3.5 w-3.5 text-copper" />
                    Tip: Click &ldquo;Mini Player&rdquo; to keep listening while
                    reading the page.
                  </span>
                  <button
                    type="button"
                    onClick={() => setPlayerState("closed")}
                    className="font-semibold text-white/90 underline underline-offset-4 hover:text-white"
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
