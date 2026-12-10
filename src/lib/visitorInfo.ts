export type DeviceCategory = "iOS" | "Android" | "Desktop" | "Tablet" | "Other Mobile";

export interface ParsedVisitorInfo {
  deviceType: DeviceCategory;
  os: string;
  browser: string;
  city: string;
  country: string;
}

export function parseUserAgent(uaRaw: string | null): {
  deviceType: DeviceCategory;
  os: string;
  browser: string;
} {
  const ua = uaRaw || "";
  const lower = ua.toLowerCase();

  // OS
  let os = "Unknown OS";
  if (/iphone|ipod/i.test(ua)) os = "iPhone (iOS)";
  else if (/ipad/i.test(ua)) os = "iPad (iPadOS)";
  else if (/android/i.test(ua)) os = "Android";
  else if (/mac os x|macintosh/i.test(ua)) os = "macOS";
  else if (/windows/i.test(ua)) os = "Windows";
  else if (/cros/i.test(ua)) os = "ChromeOS";
  else if (/linux/i.test(ua)) os = "Linux";

  // Device category (splits Mobile into iOS and Android)
  let deviceType: DeviceCategory = "Desktop";
  if (/iphone|ipod/i.test(ua)) {
    deviceType = "iOS";
  } else if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    deviceType = "Tablet";
  } else if (/android/i.test(ua)) {
    deviceType = "Android";
  } else if (/mobi|windows phone|blackberry|opera mini/i.test(ua)) {
    deviceType = "Other Mobile";
  }

  // Browser
  let browser = "Browser";
  if (lower.includes("whatsapp")) browser = "WhatsApp In-App";
  else if (lower.includes("fban") || lower.includes("fbav")) browser = "Facebook In-App";
  else if (lower.includes("instagram")) browser = "Instagram In-App";
  else if (lower.includes("edg/")) browser = "Edge";
  else if (lower.includes("opr/") || lower.includes("opera")) browser = "Opera";
  else if (lower.includes("firefox/") || lower.includes("fxios")) browser = "Firefox";
  else if (lower.includes("crios") || (lower.includes("chrome/") && !lower.includes("edg/")))
    browser = "Chrome";
  else if (lower.includes("safari/")) browser = "Safari";

  return { deviceType, os, browser };
}

export function extractVisitorInfoFromHeaders(headers: Headers): ParsedVisitorInfo {
  const { deviceType, os, browser } = parseUserAgent(headers.get("user-agent"));

  const rawCity = headers.get("x-vercel-ip-city");
  const rawCountry = headers.get("x-vercel-ip-country");

  let city = "Unknown";
  if (rawCity && rawCity.trim()) {
    try {
      city = decodeURIComponent(rawCity.trim());
    } catch {
      city = rawCity.trim();
    }
  } else if (process.env.NODE_ENV !== "production") {
    city = "Local Preview";
  }

  const country = rawCountry?.trim() || (process.env.NODE_ENV !== "production" ? "LOCAL" : "");

  return { deviceType, os, browser, city, country };
}
