"use client";

import React from "react";
import { trackClick, type TrackEventName } from "@/lib/track";
import { useUI, type WhatsAppModalMode } from "./ToastProvider";

interface TrackedExternalLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  eventName: TrackEventName;
  eventLabel?: string;
  label?: string;
  targetId?: string;
}

export function TrackedExternalLink({
  eventName,
  eventLabel,
  label,
  targetId,
  onClick,
  href,
  target,
  rel,
  children,
  ...rest
}: TrackedExternalLinkProps) {
  const isHttp = typeof href === "string" && href.startsWith("http");
  return (
    <a
      href={href}
      target={target ?? (isHttp ? "_blank" : undefined)}
      rel={rel ?? (isHttp ? "noopener noreferrer" : undefined)}
      {...rest}
      onClick={(e) => {
        trackClick(eventName, { label: label || eventLabel, targetId });
        onClick?.(e);
      }}
    >
      {children}
    </a>
  );
}

interface WhatsAppTriggerButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  mode: WhatsAppModalMode;
  subject?: string;
}

export function WhatsAppTriggerButton({
  mode,
  subject,
  onClick,
  children,
  ...rest
}: WhatsAppTriggerButtonProps) {
  const { openWhatsAppModal } = useUI();

  return (
    <button
      type="button"
      {...rest}
      onClick={(e) => {
        openWhatsAppModal(mode, subject);
        onClick?.(e);
      }}
    >
      {children}
    </button>
  );
}
