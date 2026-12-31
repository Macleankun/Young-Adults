"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Pause,
  Play,
  X,
} from "lucide-react";
import { GALLERY_PHOTOS, type GalleryPhoto } from "@/data/gallery";

const FRAME_SIZE: Record<GalleryPhoto["frame"], string> = {
  wide: "w-[260px] h-[168px] sm:w-[310px] sm:h-[198px]",
  landscape: "w-[232px] h-[168px] sm:w-[276px] sm:h-[198px]",
  portrait: "w-[164px] h-[196px] sm:w-[190px] sm:h-[228px]",
};

export function CommunityPhotoRibbon() {
  const [paused, setPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [slideDir, setSlideDir] = useState<"open" | "next" | "prev">("open");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveIndex(null);
      } else if (e.key === "ArrowRight") {
        setSlideDir("next");
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % GALLERY_PHOTOS.length
        );
      } else if (e.key === "ArrowLeft") {
        setSlideDir("prev");
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex]);

  const activePhoto =
    activeIndex !== null ? GALLERY_PHOTOS[activeIndex] : null;

  // Duplicate the sequence once so -50% -> 0% loops seamlessly left-to-right
  const trackPhotos = [...GALLERY_PHOTOS, ...GALLERY_PHOTOS];

  return (
    <section
      aria-label="Community Fellowship Moments"
      className="-mt-4 flex flex-col gap-3 md:-mt-6"
    >
      {/* Compact Top Ribbon Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-copper">
            <Camera className="h-3.5 w-3.5" />
            <span>Moments From Our Gatherings</span>
          </p>
          <span className="hidden text-xs text-[#546E7E] sm:inline">
            Hikes, picnics &amp; Sabbath afternoon studies · Tap any photo to
            view
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="btn-outline inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold"
            aria-pressed={paused}
            aria-label={paused ? "Resume photo stream" : "Pause photo stream"}
          >
            {paused ? (
              <>
                <Play className="h-3 w-3 fill-current text-copper" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Pause className="h-3 w-3 text-[#466070]" />
                <span>Pause</span>
              </>
            )}
          </button>
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-xs font-semibold text-ink underline decoration-hairline underline-offset-4 transition hover:decoration-ink"
          >
            <span>All albums</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Full-Bleed Panning Ribbon (melts softly into Glacial Mist page background) */}
      <div
        className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden py-2"
        role="region"
        aria-roledescription="panning photo strip"
      >
        {/* Soft left & right edge fades matching --paper (#EBF1F6) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#EBF1F6] via-[#EBF1F6]/75 to-transparent sm:w-24 lg:w-36"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#EBF1F6] via-[#EBF1F6]/75 to-transparent sm:w-24 lg:w-36"
        />

        <div
          className={`gallery-pan-ltr flex w-max items-start gap-4 px-2 sm:gap-5 ${
            paused || activeIndex !== null ? "gallery-pan-paused" : ""
          }`}
        >
          {trackPhotos.map((photo, idx) => {
            const realIdx = idx % GALLERY_PHOTOS.length;
            const isDuplicate = idx >= GALLERY_PHOTOS.length;
            return (
              <button
                key={`${photo.id}-${idx}`}
                type="button"
                onClick={() => {
                  setSlideDir("open");
                  setActiveIndex(realIdx);
                }}
                tabIndex={isDuplicate ? -1 : 0}
                aria-hidden={isDuplicate ? "true" : undefined}
                aria-label={`View photo from ${photo.eventTitle}`}
                className={`group relative shrink-0 overflow-hidden rounded-2xl bg-well text-left shadow-[0_10px_28px_-14px_rgba(16,42,58,0.28)] ring-1 ring-ink/10 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_-14px_rgba(16,42,58,0.38)] focus:outline-none focus:ring-2 focus:ring-copper ${FRAME_SIZE[photo.frame]} ${photo.offsetClass || ""}`}
              >
                <img
                  src={photo.src}
                  alt={isDuplicate ? "" : photo.alt}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.05]"
                />
                {/* Subtle bottom scrim & editorial caption */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D212E]/85 via-[#0D212E]/35 to-transparent px-3.5 pb-3 pt-10">
                  <p className="truncate font-heading text-[13.5px] font-semibold leading-tight text-white">
                    {photo.eventTitle}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-white/80">
                    {photo.date}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Portaled Lightbox Modal */}
      {mounted &&
        activePhoto &&
        activeIndex !== null &&
        createPortal(
          <div
            className="animate-backdrop-fade fixed inset-0 z-[140] flex items-center justify-center bg-[#091822]/85 p-3 backdrop-blur-md sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.eventTitle}
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveIndex(null);
            }}
          >
            <div className="animate-modal-pop relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#102A3A] text-white shadow-2xl">
              {/* Top Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <p className="truncate font-heading text-base font-semibold text-white sm:text-lg">
                    {activePhoto.eventTitle}
                  </p>
                  <p className="text-xs text-white/70">
                    {activePhoto.date} · Photo {activeIndex + 1} of{" "}
                    {GALLERY_PHOTOS.length}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  aria-label="Close photo viewer"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Main Photo Stage */}
              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[#0A1A24] p-2 sm:p-4">
                <img
                  key={activePhoto.id}
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  className={`max-h-[60dvh] w-auto max-w-full rounded-lg object-contain shadow-lg ${
                    slideDir === "next"
                      ? "animate-pan-from-right"
                      : slideDir === "prev"
                        ? "animate-pan-from-left"
                        : "animate-modal-pop"
                  }`}
                />

                <button
                  type="button"
                  onClick={() => {
                    setSlideDir("prev");
                    setActiveIndex(
                      (activeIndex - 1 + GALLERY_PHOTOS.length) %
                        GALLERY_PHOTOS.length
                    );
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#102A3A]/85 text-white shadow-lg ring-1 ring-white/20 transition hover:scale-105 hover:bg-copper active:scale-95"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSlideDir("next");
                    setActiveIndex((activeIndex + 1) % GALLERY_PHOTOS.length);
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#102A3A]/85 text-white shadow-lg ring-1 ring-white/20 transition hover:scale-105 hover:bg-copper active:scale-95"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              {/* Caption & Album Actions */}
              <div className="flex flex-col justify-between gap-3 border-t border-white/10 bg-[#0D2330] px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
                <p className="text-sm leading-relaxed text-white/90">
                  {activePhoto.caption}
                </p>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Link
                    href={activePhoto.href}
                    onClick={() => setActiveIndex(null)}
                    className="btn-copper inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold"
                  >
                    <span>View Session</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={activePhoto.albumUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3.5 text-xs font-semibold text-white transition hover:bg-white/20"
                  >
                    <span>Google Photos Album</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
