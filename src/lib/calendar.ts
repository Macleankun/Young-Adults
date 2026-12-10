import { DINNER_META, DINNER_PAYMENT } from "@/data/site";

function toIcsUtc(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function buildDinnerIcsContent(): string {
  const start = toIcsUtc(DINNER_META.startIso);
  const end = toIcsUtc(DINNER_META.endIso);
  const stamp = toIcsUtc(new Date().toISOString());

  const description = [
    `${DINNER_META.presenter} presents "${DINNER_META.theme}"`,
    "Special Guests: Pastor Dingani Mfune (Guest Speech) & Samuel Chiwanda (Purpose Talk)",
    `Dress Code: ${DINNER_META.dressCode} | Entry: ${DINNER_META.fee}`,
    `Payments: Bank ${DINNER_PAYMENT.bankAccount} (${DINNER_PAYMENT.accountName}) | Airtel Money ${DINNER_PAYMENT.airtelMoney}`,
    `RSVP: ${DINNER_PAYMENT.rsvpPhoneDisplay}`,
  ].join("\\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Young Adults LCC SDA//Ministry Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${DINNER_META.id}@young-adults-lcc-sda`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${DINNER_META.title} — ${DINNER_META.theme}`,
    `LOCATION:${DINNER_META.venue}, Lilongwe, Malawi`,
    `DESCRIPTION:${description}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function buildDinnerGoogleCalendarUrl(): string {
  const start = toIcsUtc(DINNER_META.startIso);
  const end = toIcsUtc(DINNER_META.endIso);
  const details = `${DINNER_META.presenter} presents "${DINNER_META.theme}". Special Guests: Pastor Dingani Mfune (Guest Speech) & Samuel Chiwanda (Purpose Talk). Dress Code: ${DINNER_META.dressCode} | Entry: ${DINNER_META.fee}. RSVP: ${DINNER_PAYMENT.rsvpPhoneDisplay} (${DINNER_PAYMENT.accountName}).`;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${DINNER_META.title} — ${DINNER_META.theme}`,
    dates: `${start}/${end}`,
    location: `${DINNER_META.venue}, Lilongwe, Malawi`,
    details,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
