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
        <path
          d="M26 218 L86 206 L90 236 L30 245 Z"
          fill="#fafafa"
          stroke="#27272a"
          strokeWidth="2"
        />
        <path
          d="M154 218 L94 206 L90 236 L150 245 Z"
          fill="#e4e4e7"
          stroke="#27272a"
          strokeWidth="2"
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
        d="M16 245 C18 164, 42 130, 88 130 C134 130, 158 164, 160 245 Z"
        fill="none"
        stroke="#d4af5a"
        strokeWidth="7"
        opacity="0.65"
      />
      <ellipse
        cx="88"
        cy="80"
        rx="34"
        ry="41"
        fill="none"
        stroke="#d4af5a"
        strokeWidth="7"
        opacity="0.65"
      />
      <path
        d="M18 245 C20 166, 44 132, 88 132 C132 132, 156 166, 158 245 Z"
        fill={`url(#chiSuit_${uid})`}
      />
      <polygon points="88,134 74,142 88,162 102,142" fill="#f8fafc" />
      <rect x="74" y="110" width="28" height="26" rx="10" fill={`url(#chiSkin_${uid})`} />
      <ellipse cx="88" cy="80" rx="31" ry="39" fill={`url(#chiSkin_${uid})`} />
      <path
        d="M62 92 C66 114, 110 114, 114 92 C108 104, 68 104, 62 92 Z"
        fill="#18181b"
        opacity="0.88"
      />
      <rect
        x="65"
        y="70"
        width="20"
        height="11"
        rx="3"
        stroke="#09090b"
        strokeWidth="2.5"
        fill="rgba(255,255,255,0.14)"
      />
      <rect
        x="92"
        y="70"
        width="20"
        height="11"
        rx="3"
        stroke="#09090b"
        strokeWidth="2.5"
        fill="rgba(255,255,255,0.14)"
      />
      <line x1="85" y1="75" x2="92" y2="75" stroke="#09090b" strokeWidth="2.5" />
      <path
        d="M78 96 Q88 104 99 96"
        stroke="#ffffff"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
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
        alt={poster.fullTitle}
        className={
          expanded
            ? "mx-auto block max-h-[50dvh] w-auto max-w-full rounded-xl object-contain md:max-h-[76dvh]"
            : "block h-auto w-full rounded-xl object-contain transition duration-300 group-hover:scale-[1.015]"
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
          <span className="text-[9px] font-bold tracking-[0.16em] text-[#f3da96]">
            LILONGWE CENTRAL CHURCH SENIOR YOUTH
          </span>
          <span className="font-script text-base italic text-[#e6c882]">
            You are invited to the
          </span>
          <span
            className={`font-serif leading-tight text-white ${
              expanded ? "text-3xl" : "text-2xl"
            }`}
          >
            END OF YEAR
            <br />
            YOUTH DINNER
          </span>
          <span className="mt-1 text-[9px] font-semibold tracking-[0.14em] text-neutral-200">
            MUSIC &amp; AWARDS ♦ PURPOSE TALKS
          </span>
        </div>

        <div className="font-script text-base italic text-[#e6c882]">
          Celebrating treasured moments
        </div>

        <div className="grid w-full grid-cols-3 gap-1 border-y border-[#e6c882]/40 py-2 text-[10px] text-neutral-100">
          <div>
            <div className="text-[8px] font-bold text-[#e6c882]">ACCOUNT</div>
            <strong>Gift Tchukambiri</strong>
          </div>
          <div>
            <div className="text-[8px] font-bold text-[#e6c882]">BANK ACC</div>
            <strong>{DINNER_PAYMENT.bankAccount}</strong>
          </div>
          <div>
            <div className="text-[8px] font-bold text-[#e6c882]">AIRTEL MONEY</div>
            <strong>{DINNER_PAYMENT.airtelMoney}</strong>
          </div>
        </div>

        <div className="flex w-full justify-between pb-1 text-[9px] font-semibold text-[#f3da96]">
          <span>Sat. 19th Dec 2026 · 6:00 PM</span>
          <span>Black Tie · Edge Water Court</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col justify-between p-4 text-left">
      <div className="flex items-start justify-between gap-2 text-[9px] font-bold uppercase tracking-[0.14em] text-[#e6c882]">
        <span>
          LILONGWE CENTRAL CHURCH
          <br />
          SENIOR YOUTH
        </span>
        <span className="text-right">
          END OF YEAR
          <br />
          YOUTH DINNER
        </span>
      </div>

      <div className="my-3 grid grid-cols-[0.9fr_1.1fr] items-center gap-3">
        <div className="aspect-[3/4.1] overflow-hidden rounded-xl border border-[#d9b366]/60 bg-black/80">
          <GuestPortraitSVG variant={poster.styleVariant} />
        </div>

        <div className="flex flex-col items-end gap-0.5 text-right">
          <span className="font-serif text-base text-neutral-100">Special</span>
          <span
            className={`font-serif italic leading-[0.92] text-gold-light ${
              expanded ? "text-5xl" : "text-4xl"
            }`}
          >
            Guest
          </span>
          <span className="mt-1 font-script text-base font-semibold italic text-[#e4c377]">
            {poster.talkType}
          </span>
          {poster.prefix && (
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-neutral-200">
              {poster.prefix}
            </span>
          )}
          <span className="font-serif text-lg uppercase leading-tight text-white">
            {poster.name}
          </span>
          <div className="my-1 h-px w-4/5 bg-[#d9b366]/55" />
          <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-neutral-200">
            {poster.dateLine}
            <br />
            {poster.venueLine}
          </span>
        </div>
      </div>

      <div className="flex items-end justify-between gap-2 pb-1">
        <div className="flex items-center gap-1.5">
          <SdaFlameEmblem />
          <span className="inline-flex h-6 w-6">
            <AyEmblem logoSrc={logoSrc} />
          </span>
        </div>
        <span className="text-right font-script text-sm italic leading-tight text-[#e4c578]">
          Celebrating
          <br />
          treasured moments
        </span>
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
              aria-label={`View ${poster.fullTitle} closer`}
              className={`group flex w-full flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#15161B] text-left transition duration-200 hover:-translate-y-0.5 hover:border-gold-light/60 ${
                !src ? "min-h-[380px]" : ""
              }`}
            >
              <div
                className={`relative w-full overflow-hidden p-2.5 ${
                  !src
                    ? `flex flex-1 flex-col ${
                        isInvite ? "poster-crimson-bg" : "poster-gold-bg"
                      }`
                    : "bg-[#09090B]"
                }`}
              >
                <PosterVisual poster={poster} src={src} logoSrc={logoSrc} />
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-3">
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-white">
                    {poster.fullTitle}
                  </div>
                  <div className="mt-0.5 text-[11px] text-neutral-400">
                    {poster.talkType}
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-gold-light transition group-hover:border-gold-light group-hover:bg-gold-light group-hover:text-ink">
                  <Maximize2 className="h-3 w-3" />
                  <span>Expand</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Lightbox Modal (portaled directly to document.body so it always centers cleanly) */}
      {activePoster &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="poster-lightbox-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedId(null);
            }}
          >
            <div className="animate-fade-up flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-obsidian text-white shadow-2xl">
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#131419] px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-gold-light">
                    Poster {selectedIndex + 1} of {GUEST_POSTERS.length}
                  </span>
                  <h2
                    id="poster-lightbox-title"
                    className="mt-0.5 truncate text-sm font-bold text-white sm:text-base"
                  >
                    {activePoster.fullTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close poster view"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-neutral-200 transition hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-3.5 sm:p-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:items-center md:gap-5">
                  {/* Full Poster Visual */}
                  <div
                    className={`relative flex items-center justify-center overflow-hidden rounded-xl border border-white/15 ${
                      posterSrcs[activePoster.id]
                        ? "bg-black p-2"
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

                  {/* Details + Navigation + Direct Registration & Payment */}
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
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Prev Poster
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
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                      >
                        Next Poster
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="space-y-3 rounded-xl border border-white/10 bg-[#131419] p-4">
                      <p className="text-sm leading-relaxed text-neutral-200">
                        {activePoster.description}
                      </p>
                      <p className="font-mono text-xs font-medium text-gold-light">
                        {activePoster.dateLine} · {activePoster.timeAndFee} ·{" "}
                        {activePoster.venueLine}
                      </p>
                      <div className="space-y-1 rounded-lg border border-white/10 bg-black/40 p-3 text-xs text-neutral-300">
                        <div>
                          <strong className="text-white">Bank:</strong>{" "}
                          <span className="font-mono">
                            {DINNER_PAYMENT.bankAccount}
                          </span>{" "}
                          ({DINNER_PAYMENT.accountName})
                        </div>
                        <div>
                          <strong className="text-white">Airtel Money:</strong>{" "}
                          <span className="font-mono">
                            {DINNER_PAYMENT.airtelMoney}
                          </span>
                        </div>
                        <div>
                          <strong className="text-white">RSVP:</strong>{" "}
                          <a
                            href={`tel:${CONTACTS.dinnerRsvp.phoneHref}`}
                            onClick={() =>
                              trackClick("call_rsvp_phone", {
                                label: "Called Gift (Dinner RSVP)",
                                targetId: "dinner-lightbox",
                              })
                            }
                            className="font-semibold text-gold-light underline-offset-2 hover:underline"
                          >
                            {CONTACTS.dinnerRsvp.phoneDisplay}
                          </a>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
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
                          className="btn-gold inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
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
                              "End of Year Youth Dinner (Dec 19, 2026 - K40,000)"
                            );
                          }}
                          className="btn-wa inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold"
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
