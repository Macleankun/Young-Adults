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
  wide: "w-[270px] h-[176px] sm:w-[330px] sm:h-[210px]",
  landscape: "w-[240px] h-[176px] sm:w-[290px] sm:h-[210px]",
  portrait: "w-[172px] h-[204px] sm:w-[200px] sm:h-[238px]",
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

  const trackPhotos = [...GALLERY_PHOTOS, ...GALLERY_PHOTOS];

  return (
    <section
      aria-label="Community Fellowship Filmstrip"
      className="w-full border-t border-white/10 bg-[#0A0B0E] py-10 text-white sm:py-12"
    >
      {/* Clean Architectural Strip Header */}
      <div className="mx-auto mb-5 flex max-w-[1360px] flex-wrap items-center justify-between gap-3 px-5 sm:px-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#F2A154]">
            <Camera className="h-3.5 w-3.5" />
            <span>Fellowship Filmstrip</span>
          </p>
          <span className="hidden text-xs text-white/50 sm:inline">
            17 real moments from hikes, picnics &amp; Sabbath circles · Tap any
            photo to inspect
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex h-8 items-center gap-1.5 border border-white/20 bg-white/5 px-3 text-[11px] font-bold uppercase tracking-[0.1em] text-white transition hover:border-white hover:bg-white/15"
            aria-pressed={paused}
            aria-label={paused ? "Resume photo stream" : "Pause photo stream"}
          >
            {paused ? (
              <>
                <Play className="h-3 w-3 fill-current text-[#B8281E]" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Pause className="h-3 w-3 text-white/80" />
                <span>Pause</span>
              </>
            )}
          </button>
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.1em] text-white/80 transition hover:text-[#B8281E]"
          >
            <span>All Albums</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Seamless Left-to-Right Dark Filmstrip */}
      <div
        className="relative w-full overflow-hidden py-2"
        role="region"
        aria-roledescription="panning photo strip"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#0A0B0E] via-[#0A0B0E]/75 to-transparent sm:w-24 lg:w-32"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#0A0B0E] via-[#0A0B0E]/75 to-transparent sm:w-24 lg:w-32"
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
                className={`group relative shrink-0 overflow-hidden bg-[#151821] text-left ring-1 ring-white/12 transition duration-300 hover:-translate-y-1 hover:ring-[#B8281E] focus:outline-none focus:ring-2 focus:ring-[#B8281E] ${FRAME_SIZE[photo.frame]} ${photo.offsetClass || ""}`}
              >
                <img
                  src={photo.src}
                  alt={isDuplicate ? "" : photo.alt}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.06]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent px-3.5 pb-3 pt-10">
                  <p className="truncate font-display text-sm font-bold uppercase tracking-wide text-white">
                    {photo.eventTitle}
                  </p>
                  <p className="mt-0.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-white/65">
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
            className="animate-backdrop-fade fixed inset-0 z-[140] flex items-center justify-center bg-black/88 p-3 backdrop-blur-md sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.eventTitle}
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveIndex(null);
            }}
          >
            <div className="animate-modal-pop relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden border border-white/15 bg-[#0A0B0E] text-white shadow-2xl">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-extrabold uppercase tracking-wide text-white sm:text-xl">
                    {activePhoto.eventTitle}
                  </p>
                  <p className="text-xs text-white/60">
                    {activePhoto.date} · Photo {activeIndex + 1} of{" "}
                    {GALLERY_PHOTOS.length}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  aria-label="Close photo viewer"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/15 bg-white/5 text-white transition hover:bg-[#B8281E]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-black p-2 sm:p-4">
                <img
                  key={activePhoto.id}
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  className={`max-h-[60dvh] w-auto max-w-full object-contain shadow-lg ${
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
                  className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-white/20 bg-black/75 text-white transition hover:scale-105 hover:bg-[#B8281E] active:scale-95"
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
                  className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-white/20 bg-black/75 text-white transition hover:scale-105 hover:bg-[#B8281E] active:scale-95"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="flex flex-col justify-between gap-3 border-t border-white/10 bg-[#111318] px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
                <p className="text-sm leading-relaxed text-white/85">
                  {activePhoto.caption}
                </p>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Link
                    href={activePhoto.href}
                    onClick={() => setActiveIndex(null)}
                    className="btn-copper inline-flex h-9 items-center gap-1.5 px-4 text-xs font-bold uppercase tracking-[0.08em]"
                  >
                    <span>View Session</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={activePhoto.albumUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 border border-white/20 bg-white/5 px-3.5 text-xs font-semibold text-white transition hover:bg-white/15"
                  >
                    <span>Google Photos</span>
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
