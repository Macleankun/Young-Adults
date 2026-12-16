"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  ArrowRight,
  Maximize2,
  MessageCircle,
  X,
} from "lucide-react";
import { GUEST_POSTERS, type PosterItem } from "@/data/posters";
import { CONTACTS, DINNER_PAYMENT, SITE_CONFIG } from "@/data/site";
import { trackClick } from "@/lib/track";
import { AyEmblem } from "./AyEmblem";
import { useUI } from "./ToastProvider";

interface PosterGalleryProps {
  logoSrc: string | null;
  posterSrcs: Record<PosterItem["id"], string | null>;
}

function SdaFlameEmblem() {
  return (
    <span
      className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/35 bg-red-700 p-1"
      title="Seventh-day Adventist Emblem"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2">
        <path d="M12 3C9 8 7 11 12 16C17 11 15 8 12 3Z" fill="#ffffff" />
        <path d="M5 19H19" />
      </svg>
    </span>
  );
}

function GuestPortraitSVG({ variant }: { variant: "mfune" | "chiwanda" }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  if (variant === "mfune") {
    return (
      <svg
        viewBox="0 0 180 245"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id={`mfuneBg_${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#27272a" />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>
        </defs>
        <rect width="180" height="245" fill={`url(#mfuneBg_${uid})`} />
        <circle cx="90" cy="85" r="34" fill="#a1a1aa" />
        <path d="M18 245 C22 166, 46 134, 90 134 C134 134, 158 166, 162 245 Z" fill="#52525b" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 180 245"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-full w-full"
    >
      <defs>
        <linearGradient id={`chiBg_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2e2412" />
          <stop offset="100%" stopColor="#090806" />
        </linearGradient>
      </defs>
      <rect width="180" height="245" fill={`url(#chiBg_${uid})`} />
      <circle cx="88" cy="82" r="32" fill="#8b5230" />
      <path d="M18 245 C22 166, 46 134, 88 134 C130 134, 154 166, 158 245 Z" fill="#27272a" />
    </svg>
  );
}

function PosterVisual({
  poster,
  src,
  logoSrc,
  expanded = false,
  compact = false,
}: {
  poster: PosterItem;
  src: string | null;
  logoSrc: string | null;
  expanded?: boolean;
  compact?: boolean;
}) {
  if (src) {
    return (
      <img
        src={src}
        alt={`${poster.fullTitle}, ${poster.talkType}`}
        className={
          expanded
            ? "mx-auto block max-h-[50dvh] w-auto max-w-full rounded-lg object-contain shadow-sm md:max-h-[76dvh]"
            : compact
            ? "block h-full w-full rounded-lg object-cover object-top transition duration-300 group-hover:scale-[1.02]"
            : "block h-auto w-full rounded-lg object-contain transition duration-300 group-hover:scale-[1.01]"
        }
      />
    );
  }

  if (poster.styleVariant === "invite") {
    return (
      <div className="poster-crimson-bg relative flex min-h-[340px] flex-1 flex-col items-center justify-between gap-2.5 rounded-lg p-5 text-center text-white">
        <div className="flex w-full items-center justify-between">
          <SdaFlameEmblem />
          <span className="inline-flex h-7 w-7 items-center justify-center">
            <AyEmblem logoSrc={logoSrc} />
          </span>
        </div>
        <span className="font-heading text-2xl font-semibold">
          End of Year Youth Dinner
        </span>
        <span className="text-xs text-[#f3da96]">
          Sat, 19 Dec 2026 at Edge Water Court
        </span>
      </div>
    );
  }

  return (
    <div className="poster-gold-bg flex h-full min-h-[160px] items-center justify-center rounded-lg p-3">
      <GuestPortraitSVG variant={poster.styleVariant} />
    </div>
  );
}

export function PosterGallery({ logoSrc, posterSrcs }: PosterGalleryProps) {
  const [selectedId, setSelectedId] = useState<PosterItem["id"] | null>(null);
  const { openWhatsAppModal } = useUI();

  const selectedIndex = selectedId
    ? GUEST_POSTERS.findIndex((p) => p.id === selectedId)
    : -1;
  const activePoster = selectedIndex >= 0 ? GUEST_POSTERS[selectedIndex] : null;

  useEffect(() => {
    if (!activePoster) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedId(null);
      if (e.key === "ArrowRight") {
        const next = GUEST_POSTERS[(selectedIndex + 1) % GUEST_POSTERS.length];
        setSelectedId(next.id);
      }
      if (e.key === "ArrowLeft") {
        const prev =
          GUEST_POSTERS[
            (selectedIndex - 1 + GUEST_POSTERS.length) % GUEST_POSTERS.length
          ];
        setSelectedId(prev.id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activePoster, selectedIndex]);

  const handleOpenPoster = (poster: PosterItem) => {
    setSelectedId(poster.id);
    trackClick("view_poster", {
      label: `Poster Viewed: ${poster.fullTitle}`,
      targetId: poster.id,
    });
  };

  const leadPoster = GUEST_POSTERS[0];
  const guestPosters = GUEST_POSTERS.slice(1);

  return (
    <>
      {/* Asymmetric Editorial Spread: Lead Invitation + Stacked Special Guest Features */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left Feature: Main Invitation Poster */}
        <button
          type="button"
          onClick={() => handleOpenPoster(leadPoster)}
          aria-label={`View ${leadPoster.fullTitle} poster`}
          className="editorial-card editorial-card-interactive group flex flex-col justify-between overflow-hidden p-4 text-left sm:p-5 lg:col-span-6"
        >
          <div className="w-full overflow-hidden rounded-lg bg-[#27060b]">
            <PosterVisual
              poster={leadPoster}
              src={posterSrcs[leadPoster.id]}
              logoSrc={logoSrc}
            />
          </div>

          <div className="mt-4 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-copper">
                {leadPoster.talkType}
              </div>
              <div className="font-heading mt-0.5 text-xl font-semibold text-ink">
                {leadPoster.fullTitle}
              </div>
              <p className="mt-1 text-xs text-[#466070]">
                {leadPoster.dateLine} at {leadPoster.venueLine}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition group-hover:bg-ink group-hover:text-white">
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Full Poster</span>
            </span>
          </div>
        </button>

        {/* Right Stack: Two Horizontal Special Guest Feature Cards */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          {guestPosters.map((poster) => (
            <button
              key={poster.id}
              type="button"
              onClick={() => handleOpenPoster(poster)}
              aria-label={`View ${poster.fullTitle} poster`}
              className="editorial-card editorial-card-interactive group flex flex-1 flex-col gap-4 p-4 text-left sm:flex-row sm:items-center sm:p-5"
            >
              <div className="aspect-[4/5] w-full shrink-0 overflow-hidden rounded-lg bg-[#12100c] sm:h-full sm:w-44">
                <PosterVisual
                  poster={poster}
                  src={posterSrcs[poster.id]}
                  logoSrc={logoSrc}
                  compact
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 py-1">
                <div>
                  <span className="text-xs font-semibold text-copper">
                    {poster.talkType}
                  </span>
                  <h3 className="font-heading mt-1 text-2xl font-semibold leading-snug text-ink transition group-hover:text-copper">
                    {poster.fullTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#466070]">
                    {poster.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 text-xs">
                  <span className="font-medium text-[#546E7E]">
                    {poster.dateLine}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-ink transition group-hover:text-copper">
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Open poster</span>
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activePoster &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#091822]/60 p-3 backdrop-blur-sm sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="poster-lightbox-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedId(null);
            }}
          >
            <div className="animate-fade-up flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white text-ink shadow-2xl">
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-hairline bg-paper px-4 py-3.5 sm:px-5">
                <div className="min-w-0">
                  <span className="text-xs font-medium text-[#466070]">
                    Poster {selectedIndex + 1} of {GUEST_POSTERS.length}
                  </span>
                  <h2
                    id="poster-lightbox-title"
                    className="font-heading truncate text-lg font-semibold text-ink"
                  >
                    {activePoster.fullTitle} ({activePoster.talkType})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close poster view"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#466070] transition hover:bg-well hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:items-center md:gap-7">
                  <div className="relative flex items-center justify-center overflow-hidden rounded-xl bg-paper p-3">
                    <PosterVisual
                      poster={activePoster}
                      src={posterSrcs[activePoster.id]}
                      logoSrc={logoSrc}
                      expanded
                    />
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedId(
                            GUEST_POSTERS[
                              (selectedIndex - 1 + GUEST_POSTERS.length) %
                                GUEST_POSTERS.length
                            ].id
                          )
                        }
                        className="btn-outline inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Previous
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedId(
                            GUEST_POSTERS[
                              (selectedIndex + 1) % GUEST_POSTERS.length
                            ].id
                          )
                        }
                        className="btn-outline inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold"
                      >
                        Next
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="space-y-3.5 rounded-xl bg-paper p-4">
                      <p className="text-sm leading-relaxed text-[#2C4657]">
                        {activePoster.description}
                      </p>
                      <p className="text-xs font-semibold text-copper">
                        {activePoster.dateLine} at {activePoster.venueLine} (
                        {activePoster.timeAndFee})
                      </p>
                      <div className="space-y-1.5 rounded-lg bg-white p-3.5 text-xs text-[#3C5565]">
                        <div>
                          <strong className="font-semibold text-ink">
                            Bank:
                          </strong>{" "}
                          <span className="font-semibold tabular-nums text-ink">
                            {DINNER_PAYMENT.bankAccount}
                          </span>{" "}
                          ({DINNER_PAYMENT.accountName})
                        </div>
                        <div>
                          <strong className="font-semibold text-ink">
                            Airtel Money:
                          </strong>{" "}
                          <span className="font-semibold tabular-nums text-ink">
                            {DINNER_PAYMENT.airtelMoney}
                          </span>
                        </div>
                        <div>
                          <strong className="font-semibold text-ink">
                            RSVP:
                          </strong>{" "}
                          <a
                            href={`tel:${CONTACTS.dinnerRsvp.phoneHref}`}
                            onClick={() =>
                              trackClick("call_rsvp_phone", {
                                label: "Called Gift (Dinner RSVP)",
                                targetId: "dinner-lightbox",
                              })
                            }
                            className="font-semibold tabular-nums text-copper underline-offset-2 hover:underline"
                          >
                            {CONTACTS.dinnerRsvp.phoneDisplay}
                          </a>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 pt-0.5">
                        <a
                          href={SITE_CONFIG.dinnerFormUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            trackClick("dinner_google_form", {
                              label: "Dinner Google Form (Poster Lightbox)",
                              targetId: activePoster.id,
                            })
                          }
                          className="btn-copper inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold"
                        >
                          <span>Register on Google Form</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(null);
                            openWhatsAppModal(
                              "dinner",
                              "End of Year Youth Dinner (19 Dec 2026, K40,000)"
                            );
                          }}
                          className="btn-wa inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>WhatsApp RSVP (Gift)</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
