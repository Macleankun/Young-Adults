"use client";

import { Share2 } from "lucide-react";
import { SITE_CONFIG } from "@/data/site";
import { trackClick } from "@/lib/track";

interface ShareWhatsAppButtonProps {
  message: string;
  path: string;
  targetId: string;
  trackLabel: string;
  buttonLabel?: string;
  className?: string;
}

export function ShareWhatsAppButton({
  message,
  path,
  targetId,
  trackLabel,
  buttonLabel = "Share on WhatsApp",
  className,
}: ShareWhatsAppButtonProps) {
  function handleShare() {
    const origin =
      typeof window !== "undefined" && window.location.origin
        ? window.location.origin
        : SITE_CONFIG.siteUrl;
    const url = `${origin}${path.startsWith("/") ? path : `/${path}`}`;
    const fullText = `${message}\n${url}`;

    trackClick("share_whatsapp", {
      label: trackLabel,
      targetId,
      path,
    });

    window.open(
      `https://wa.me/?text=${encodeURIComponent(fullText)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className={
        className ||
        "btn-outline inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"
      }
    >
      <Share2
        className={`h-3.5 w-3.5 ${className ? "text-current" : "text-emerald-700"}`}
      />
      <span>{buttonLabel}</span>
    </button>
  );
}
