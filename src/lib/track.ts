export type TrackEventName =
  | "dinner_google_form"
  | "dinner_whatsapp_rsvp"
  | "general_whatsapp_inquiry"
  | "whatsapp_group_join"
  | "copy_bank_account"
  | "copy_airtel_money"
  | "call_rsvp_phone"
  | "call_leader_phone"
  | "open_photo_album"
  | "view_poster"
  | "add_to_calendar"
  | "shoebox_submitted"
  | "rating_submitted"
  | "share_whatsapp"
  | "open_directions"
  | "open_scripture"
  | "prayer_submitted"
  | "prayer_prayed"
  | "topic_suggested"
  | "payment_proof_submitted";

export interface TrackEventMeta {
  name: TrackEventName;
  title: string;
  category: "Registration & RSVP" | "Payments" | "Community" | "Engagement";
}

export const EVENT_CATALOG: Record<TrackEventName, TrackEventMeta> = {
  dinner_google_form: {
    name: "dinner_google_form",
    title: "Dinner Google Form Opened",
    category: "Registration & RSVP",
  },
  dinner_whatsapp_rsvp: {
    name: "dinner_whatsapp_rsvp",
    title: "Dinner WhatsApp RSVP Sent (Gift)",
    category: "Registration & RSVP",
  },
  payment_proof_submitted: {
    name: "payment_proof_submitted",
    title: "Dinner Proof of Payment Submitted",
    category: "Payments",
  },
  copy_bank_account: {
    name: "copy_bank_account",
    title: "Bank Account Number Copied",
    category: "Payments",
  },
  copy_airtel_money: {
    name: "copy_airtel_money",
    title: "Airtel Money Number Copied",
    category: "Payments",
  },
  call_rsvp_phone: {
    name: "call_rsvp_phone",
    title: "RSVP Phone Call Tapped (Gift)",
    category: "Registration & RSVP",
  },
  add_to_calendar: {
    name: "add_to_calendar",
    title: "Added Dinner to Calendar",
    category: "Registration & RSVP",
  },
  share_whatsapp: {
    name: "share_whatsapp",
    title: "Shared Link on WhatsApp",
    category: "Community",
  },
  whatsapp_group_join: {
    name: "whatsapp_group_join",
    title: "WhatsApp Community Group Clicked",
    category: "Community",
  },
  general_whatsapp_inquiry: {
    name: "general_whatsapp_inquiry",
    title: "General WhatsApp Inquiry (Maclean)",
    category: "Community",
  },
  call_leader_phone: {
    name: "call_leader_phone",
    title: "Leader Phone Call Tapped",
    category: "Community",
  },
  open_directions: {
    name: "open_directions",
    title: "Opened Google Maps Directions",
    category: "Registration & RSVP",
  },
  open_photo_album: {
    name: "open_photo_album",
    title: "Google Photos Album Opened",
    category: "Engagement",
  },
  view_poster: {
    name: "view_poster",
    title: "Poster Opened in Lightbox",
    category: "Engagement",
  },
  open_scripture: {
    name: "open_scripture",
    title: "Opened Bible Scripture Reference",
    category: "Engagement",
  },
  shoebox_submitted: {
    name: "shoebox_submitted",
    title: "Shoe Box Question Submitted",
    category: "Engagement",
  },
  rating_submitted: {
    name: "rating_submitted",
    title: "Session or Event Rated",
    category: "Engagement",
  },
  prayer_submitted: {
    name: "prayer_submitted",
    title: "Prayer Request Submitted",
    category: "Community",
  },
  prayer_prayed: {
    name: "prayer_prayed",
    title: 'Tapped "I Prayed" on Prayer Wall',
    category: "Community",
  },
  topic_suggested: {
    name: "topic_suggested",
    title: "Bible Study Topic Suggested",
    category: "Engagement",
  },
};

export function trackClick(
  eventName: TrackEventName,
  options?: { label?: string; targetId?: string; path?: string }
): void {
  if (typeof window === "undefined") return;

  const payload = JSON.stringify({
    eventName,
    label: options?.label || EVENT_CATALOG[eventName]?.title || eventName,
    targetId: options?.targetId || null,
    path: options?.path || window.location.pathname,
  });

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/track", blob)) {
        return;
      }
    }
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Tracking must never interrupt user navigation or actions
  }
}
