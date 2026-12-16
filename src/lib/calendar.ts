import { DINNER_META, DINNER_PAYMENT, SITE_CONFIG } from "@/data/site";

function toIcsUtc(iso: string): string {
  return new Date(iso)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

function escapeIcs(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

export function buildDinnerIcsContent(): string {
  const start = toIcsUtc(DINNER_META.startIso);
  const end = toIcsUtc(DINNER_META.endIso);
  const stamp = toIcsUtc(new Date().toISOString());

  const description = [
    `${DINNER_META.presenter} presents "${DINNER_META.theme}"`,
    "Special Guests: Pastor Dingani Mfune (Guest Speech) & Samuel Chiwanda (Purpose Talk)",
    `Dress Code: ${DINNER_META.dressCode} | Ticket: ${DINNER_META.fee}`,
    `Payments to ${DINNER_PAYMENT.accountName} | Bank: ${DINNER_PAYMENT.bankAccount} | Airtel Money: ${DINNER_PAYMENT.airtelMoney}`,
    `Register: ${SITE_CONFIG.dinnerFormUrl}`,
    `Details: ${SITE_CONFIG.siteUrl}/dinner`,
  ].join("\n");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//LCC Young Adults//Ministry Hub//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${DINNER_META.id}@young-adults-six.vercel.app`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcs(`${DINNER_META.title}: ${DINNER_META.theme}`)}`,
    `LOCATION:${escapeIcs(`${DINNER_META.venue}, Lilongwe, Malawi`)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    `URL:${SITE_CONFIG.siteUrl}/dinner`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.join("\r\n")}\r\n`;
}

export function buildDinnerGoogleCalendarUrl(): string {
  const start = toIcsUtc(DINNER_META.startIso);
  const end = toIcsUtc(DINNER_META.endIso);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${DINNER_META.title}: ${DINNER_META.theme}`,
    dates: `${start}/${end}`,
    location: `${DINNER_META.venue}, Lilongwe, Malawi`,
    details: `${DINNER_META.presenter} presents "${DINNER_META.theme}". Special Guests: Pastor Dingani Mfune (Guest Speech) & Samuel Chiwanda (Purpose Talk). Dress Code: ${DINNER_META.dressCode}. Ticket: ${DINNER_META.fee}. Register: ${SITE_CONFIG.dinnerFormUrl}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
