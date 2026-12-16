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
          <linearGradient id={`mfuneSuit_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#71717a" />
            <stop offset="50%" stopColor="#52525b" />
            <stop offset="100%" stopColor="#27272a" />
          </linearGradient>
          <linearGradient id={`mfuneSkin_${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a1a1aa" />
            <stop offset="100%" stopColor="#52525b" />
          </linearGradient>
        </defs>
        <rect width="180" height="245" fill={`url(#mfuneBg_${uid})`} />
        <path
          d="M12 245 C14 166, 40 132, 90 132 C140 132, 166 166, 168 245 Z"
          fill={`url(#mfuneSuit_${uid})`}
        />
        <polygon points="90,136 66,144 74,218 90,224 106,218 114,144" fill="#3f3f46" />
        <polygon points="90,136 74,140 82,188 90,196 98,188 106,140" fill="#f4f4f5" />
        <polygon points="90,144 85,152 83,194 90,204 97,194 95,152" fill="#27272a" />
        <rect x="75" y="112" width="30" height="26" rx="10" fill={`url(#mfuneSkin_${uid})`} />
        <ellipse cx="90" cy="82" rx="33" ry="40" fill={`url(#mfuneSkin_${uid})`} />
        <path
          d="M62 94 C66 116, 114 116, 118 94 C112 106, 68 106, 62 94 Z"
          fill="#27272a"
          opacity="0.85"
        />
        <rect
          x="65"
          y="72"
          width="21"
          height="12"
          rx="3"
          stroke="#18181b"
          strokeWidth="2.5"
          fill="rgba(255,255,255,0.12)"
        />
        <rect
          x="94"
          y="72"
          width="21"
          height="12"
          rx="3"
          stroke="#18181b"
          strokeWidth="2.5"
          fill="rgba(255,255,255,0.12)"
        />
        <line x1="86" y1="77" x2="94" y2="77" stroke="#18181b" strokeWidth="2.5" />
        <path
          d="M80 99 Q90 105 100 99"
          stroke="#18181b"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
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
        <linearGradient id={`chiSuit_${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3f3f46" />
          <stop offset="55%" stopColor="#27272a" />
          <stop offset="100%" stopColor="#18181b" />
        </linearGradient>
        <linearGradient id={`chiSkin_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a8643b" />
          <stop offset="100%" stopColor="#6b381b" />
        </linearGradient>
      </defs>
      <rect width="180" height="245" fill={`url(#chiBg_${uid})`} />
      <path
        d="M18 245 C20 166, 44 132, 88 132 C132 132, 156 166, 158 245 Z"
        fill={`url(#chiSuit_${uid})`}
      />
      <rect x="74" y="110" width="28" height="26" rx="10" fill={`url(#chiSkin_${uid})`} />
      <ellipse cx="88" cy="80" rx="31" ry="39" fill={`url(#chiSkin_${uid})`} />
    </svg>
  );
}

function PosterVisual({
  poster,
  src,
  logoSrc,
  expanded = false,
}: {
  poster: PosterItem;
  src: string | null;
  logoSrc: string | null;
  expanded?: boolean;
}) {
  if (src) {
    return (
      <img
        src={src}
        alt={`${poster.fullTitle}, ${poster.talkType}`}
        className={
          expanded
            ? "mx-auto block max-h-[50dvh] w-auto max-w-full rounded-md object-contain shadow-sm md:max-h-[76dvh]"
            : "block h-auto w-full rounded-md object-contain transition duration-300 group-hover:scale-[1.01]"
        }
      />
    );
  }

  if (poster.styleVariant === "invite") {
    return (
      <div className="relative flex flex-1 flex-col items-center justify-between gap-2.5 p-4 text-center">
        <div className="flex w-full items-center justify-between">
          <SdaFlameEmblem />
          <span className="inline-flex h-7 w-7 items-center justify-center">
            <AyEmblem logoSrc={logoSrc} />
          </span>
        </div>

        <div className="flex flex-col items-center gap-1">
          <span className="text-[10px] font-bold text-[#f3da96]">
            LILONGWE CENTRAL CHURCH SENIOR YOUTH
          </span>
          <span className="text-xl font-bold text-white">
            END OF YEAR YOUTH DINNER
          </span>
        </div>

        <div className="grid w-full grid-cols-3 gap-1 border-y border-[#e6c882]/40 py-2 text-[10px] text-neutral-100">
          <div>
            <div className="text-[8px] font-bold text-[#e6c882]">ACCOUNT</div>
            <strong>Gift Tchukambiri</strong>
          </div>
          <div>
            <div className="text-[8px] font-bold text-[#e6c882]">BANK</div>
            <strong>{DINNER_PAYMENT.bankAccount}</strong>
          </div>
          <div>
            <div className="text-[8px] font-bold text-[#e6c882]">AIRTEL</div>
            <strong>{DINNER_PAYMENT.airtelMoney}</strong>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col justify-between p-4 text-left">
      <div className="my-3 grid grid-cols-[0.9fr_1.1fr] items-center gap-3">
        <div className="aspect-[3/4.1] overflow-hidden rounded-lg border border-[#d9b366]/60 bg-black/80">
          <GuestPortraitSVG variant={poster.styleVariant} />
        </div>
        <div className="flex flex-col items-end gap-1 text-right">
          <span className="text-sm text-neutral-100">Special Guest</span>
          <span className="text-lg font-bold text-white">{poster.name}</span>
          <span className="text-xs text-[#e4c377]">{poster.talkType}</span>
        </div>
      </div>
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

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GUEST_POSTERS.map((poster) => {
          const src = posterSrcs[poster.id];
          const isInvite = poster.styleVariant === "invite";
          return (
            <button
              key={poster.id}
              type="button"
              onClick={() => handleOpenPoster(poster)}
              aria-label={`View ${poster.fullTitle} poster`}
              className={`editorial-card editorial-card-interactive group flex w-full flex-col overflow-hidden text-left ${
                !src ? "min-h-[380px]" : ""
              }`}
            >
              <div
                className={`relative w-full overflow-hidden p-2.5 ${
                  !src
                    ? `flex flex-1 flex-col ${
                        isInvite ? "poster-crimson-bg" : "poster-gold-bg"
                      }`
                    : "bg-well"
                }`}
              >
                <PosterVisual poster={poster} src={src} logoSrc={logoSrc} />
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-hairline bg-white px-4 py-3.5">
                <div className="min-w-0">
                  <div className="font-heading truncate text-sm font-bold text-ink">
                    {poster.fullTitle}
                  </div>
                  <div className="mt-0.5 text-xs text-[#6B707A]">
                    {poster.talkType}
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-hairline bg-paper px-2.5 py-1 text-xs font-semibold text-ink transition group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                  <Maximize2 className="h-3 w-3" />
                  <span>View</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {activePoster &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="poster-lightbox-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedId(null);
            }}
          >
            <div className="animate-fade-up flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-hairline bg-white text-ink shadow-2xl">
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-hairline bg-paper px-4 py-3.5 sm:px-5">
                <div className="min-w-0">
                  <span className="text-xs font-medium text-[#6B707A]">
                    Poster {selectedIndex + 1} of {GUEST_POSTERS.length}
                  </span>
                  <h2
                    id="poster-lightbox-title"
                    className="font-heading truncate text-base font-bold text-ink"
                  >
                    {activePoster.fullTitle} ({activePoster.talkType})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close poster view"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hairline bg-white text-[#575B64] transition hover:bg-well hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-3.5 sm:p-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:items-center md:gap-6">
                  <div
                    className={`relative flex items-center justify-center overflow-hidden rounded-lg border border-hairline ${
                      posterSrcs[activePoster.id]
                        ? "bg-well p-2.5"
                        : `min-h-[420px] flex-col ${
                            activePoster.styleVariant === "invite"
                              ? "poster-crimson-bg"
                              : "poster-gold-bg"
                          }`
                    }`}
                  >
                    <PosterVisual
                      poster={activePoster}
                      src={posterSrcs[activePoster.id]}
                      logoSrc={logoSrc}
                      expanded
                    />
                  </div>

                  <div className="flex flex-col gap-3.5">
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

                    <div className="space-y-3 rounded-lg border border-hairline bg-paper p-4">
                      <p className="text-sm leading-relaxed text-[#464A54]">
                        {activePoster.description}
                      </p>
                      <p className="text-xs font-semibold text-crimson">
                        {activePoster.dateLine} at {activePoster.venueLine} (
                        {activePoster.timeAndFee})
                      </p>
                      <div className="space-y-1.5 rounded-lg border border-hairline bg-white p-3.5 text-xs text-[#464A54]">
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
                            className="font-semibold tabular-nums text-crimson underline-offset-2 hover:underline"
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
                          className="btn-ink inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold"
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
