"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight } from "lucide-react";

interface HeroSlide {
  id: string;
  src: string;
  alt: string;
  eyebrow: string;
  headlineTop: string;
  headlineAccent: string;
  caption: string;
  href: string;
  ctaLabel: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-masks",
    src: "/images/gallery/masks-we-wear-2.webp",
    alt: "Lilongwe Central SDA Young Adults gathered under the trees for The Masks We Wear",
    eyebrow: "LILONGWE CENTRAL SDA · AREA 14",
    headlineTop: "GROW IN FAITH.",
    headlineAccent: "CONNECT IN PURPOSE.",
    caption:
      "Weekly Sabbath School, 18 Ellen G. White classics, honest Bible studies, and real community under the Lilongwe trees.",
    href: "/sabbath-school",
    ctaLabel: "This Week's Study",
  },
  {
    id: "slide-picnic",
    src: "/images/gallery/youth-picnic-1.webp",
    alt: "Young adults playing games together at Lilongwe Botanical Garden",
    eyebrow: "FELLOWSHIP BEYOND THE WALLS",
    headlineTop: "REAL COMMUNITY.",
    headlineAccent: "EVERY SABBATH.",
    caption:
      "From Botanical Garden picnics and Bunda Mountain hikes to candid afternoon Bible circles.",
    href: "/events",
    ctaLabel: "Explore Events & Photos",
  },
  {
    id: "slide-courtship",
    src: "/images/gallery/courtship-1.webp",
    alt: "Young adults in an outdoor circle discussion on Courtship, Dating & Marriage",
    eyebrow: "REAL SABBATH CONVERSATIONS",
    headlineTop: "HONEST QUESTIONS.",
    headlineAccent: "BIBLICAL ANSWERS.",
    caption:
      "Revisit real ice breakers, room Q&A, scriptures, and takeaways from every recorded study session.",
    href: "/studies",
    ctaLabel: "Browse Bible Studies",
  },
  {
    id: "slide-picnic-games",
    src: "/images/gallery/youth-picnic-2.webp",
    alt: "Youth obstacle course game at the Botanical Garden",
    eyebrow: "SPIRIT OF PROPHECY LIBRARY",
    headlineTop: "18 CLASSICS.",
    headlineAccent: "READ IN-APP.",
    caption:
      "Read Steps to Christ, The Desire of Ages, and 16 more Ellen G. White books with line bookmarks, highlights, and notes.",
    href: "/library",
    ctaLabel: "Open EGW Library",
  },
  {
    id: "slide-romance",
    src: "/images/gallery/masks-we-wear-1.webp",
    alt: "Young adults gathered under the trees for Sabbath afternoon fellowship",
    eyebrow: "SHARED REFLECTIONS & Q&A",
    headlineTop: "ASK FREELY.",
    headlineAccent: "GROW TOGETHER.",
    caption:
      "Share anonymous answers to weekly Sabbath School prompts, ask questions on books, and encourage one another.",
    href: "/community",
    ctaLabel: "Visit Q&A Board",
  },
  {
    id: "slide-standing-firm",
    src: "/images/gallery/standing-firm-1.webp",
    alt: "First Bible study circle inside Lilongwe Central SDA Church Hall",
    eyebrow: "WHERE IT BEGAN · AREA 14",
    headlineTop: "STANDING FIRM.",
    headlineAccent: "NEVER ALONE.",
    caption:
      "A welcoming space for young adults in Lilongwe to pray, study Scripture, and walk with Christ.",
    href: "/prayer",
    ctaLabel: "Open Prayer Wall",
  },
];

export function HeroPhotoShowcase() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const next = useCallback(() => {
    setIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const prev = useCallback(() => {
    setIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(next, 6200);
    return () => window.clearInterval(timer);
  }, [paused, next]);

  const activeSlide = HERO_SLIDES[index];

  const openRadio = () => {
    window.dispatchEvent(new Event("open-live-radio"));
  };

  return (
    <section
      aria-label="Featured Fellowship Photography"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const diff = endX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(diff) > 45) {
          if (diff < 0) next();
          else prev();
        }
      }}
      className="relative h-[82svh] min-h-[540px] max-h-[820px] w-full overflow-hidden bg-[#0A0B0E] select-none"
    >
      {/* Full-Bleed Horizontal Sliding Track */}
      <div
        className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
        style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
      >
        {HERO_SLIDES.map((slide, i) => (
          <div
            key={slide.id}
            className="relative h-full w-full shrink-0 overflow-hidden bg-[#0A0B0E]"
          >
            <img
              src={slide.src}
              alt={slide.alt}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              className={`h-full w-full object-cover object-center ${
                i === index ? "animate-ken-burns" : "scale-100"
              }`}
            />
          </div>
        ))}
      </div>

      {/* Cinematic Dark Vignette Scrims (Preserves photo brilliance while ensuring crisp legibility) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0B0E] via-[#0A0B0E]/45 to-black/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A0B0E]/75 via-[#0A0B0E]/20 to-transparent"
      />

      {/* Left / Right Subtle Navigation Arrows (Desktop) */}
      <button
        type="button"
        onClick={prev}
        aria-label="Previous featured photo"
        className="absolute left-4 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-black/45 text-white backdrop-blur-sm transition hover:border-white hover:bg-[#DC3F27] md:inline-flex"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={next}
        aria-label="Next featured photo"
        className="absolute right-4 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-black/45 text-white backdrop-blur-sm transition hover:border-white hover:bg-[#DC3F27] md:inline-flex"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Editorial Foreground Content */}
      <div className="absolute inset-x-0 bottom-0 z-10 mx-auto flex w-full max-w-[1360px] flex-col gap-6 px-5 pb-14 pt-24 sm:px-8 md:pb-16">
        <div
          key={activeSlide.id}
          className="animate-pan-content max-w-3xl space-y-3"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F27D63] sm:text-xs">
            {activeSlide.eyebrow}
          </p>
          <h1 className="font-display text-[3.1rem] font-extrabold uppercase italic leading-[0.92] tracking-[0.01em] text-white sm:text-[4.5rem] lg:text-[5.4rem]">
            {activeSlide.headlineTop}
            <br />
            <span className="text-white/90">{activeSlide.headlineAccent}</span>
          </h1>
          <p className="max-w-[54ch] text-sm leading-relaxed text-white/80 sm:text-base">
            {activeSlide.caption}
          </p>
        </div>

        {/* Crisp Action Row + Live Radio Waveform Trigger */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={activeSlide.href}
            className="btn-copper inline-flex min-h-[46px] items-center justify-center gap-2 px-6 text-xs font-bold uppercase tracking-[0.12em] sm:text-[13px]"
          >
            <span>{activeSlide.ctaLabel}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/library"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-white/25 bg-black/45 px-5 text-xs font-bold uppercase tracking-[0.1em] text-white backdrop-blur-sm transition hover:border-white hover:bg-white hover:text-[#0A0B0E] sm:text-[13px]"
          >
            <BookOpen className="h-4 w-4" />
            <span>18 EGW Books</span>
          </Link>

          <button
            type="button"
            onClick={openRadio}
            className="inline-flex min-h-[46px] items-center justify-center gap-2.5 border border-white/25 bg-white/10 px-5 text-xs font-bold uppercase tracking-[0.1em] text-white backdrop-blur-md transition hover:border-[#DC3F27] hover:bg-[#DC3F27] sm:text-[13px]"
          >
            <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
              <span className="animate-audio-wave h-full w-[2px] bg-white" />
              <span
                className="animate-audio-wave h-2/3 w-[2px] bg-white"
                style={{ animationDelay: "0.2s" }}
              />
              <span
                className="animate-audio-wave h-4/5 w-[2px] bg-white"
                style={{ animationDelay: "0.4s" }}
              />
            </span>
            <span>24/7 Live Radio</span>
          </button>
        </div>

        {/* MKBHD-Style Centered Bottom Pagination Dots */}
        <div
          className="mt-1 flex items-center justify-between gap-4 pt-2"
          role="tablist"
          aria-label="Hero slide pagination"
        >
          <div className="flex items-center gap-2">
            {HERO_SLIDES.map((slide, i) => {
              const active = i === index;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show slide ${i + 1}: ${slide.eyebrow}`}
                  onClick={() => setIndex(i)}
                  className={`h-2 transition-all duration-300 ${
                    active
                      ? "w-8 bg-[#DC3F27]"
                      : "w-2 bg-white/45 hover:bg-white/80"
                  }`}
                />
              );
            })}
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55 tabular-nums">
            0{index + 1} / 0{HERO_SLIDES.length}
          </span>
        </div>
      </div>
    </section>
  );
}
