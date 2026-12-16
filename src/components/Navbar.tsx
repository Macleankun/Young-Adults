"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Calendar,
  HandHeart,
  Heart,
  Home,
  MapPin,
  Menu,
  MessageCircle,
  Sparkles,
  User,
  X,
} from "lucide-react";
import {
  CONTACTS,
  DINNER_META,
  NAV_ITEMS,
  SITE_CONFIG,
  VENUES,
  type NavItem,
} from "@/data/site";
import { AyEmblem } from "./AyEmblem";
import { useUI } from "./ToastProvider";

const ICON_MAP: Record<
  NavItem["icon"],
  React.ComponentType<{ className?: string }>
> = {
  home: Home,
  sparkles: Sparkles,
  bookOpen: BookOpen,
  calendar: Calendar,
  handHeart: HandHeart,
  heart: Heart,
  user: User,
  messageCircle: MessageCircle,
};

function isActiveRoute(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar({
  logoSrc,
  showDinnerPill,
}: {
  logoSrc: string | null;
  showDinnerPill?: boolean;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { openWhatsAppModal } = useUI();

  const isDinnerUpcoming =
    showDinnerPill ?? new Date(DINNER_META.endIso).getTime() > Date.now();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const desktopLinks = NAV_ITEMS.filter((i) => i.href !== "/join");

  return (
    <>
      <header className="sticky top-0 z-40 w-full">
        {/* Tier 1: Cohesive Warm Stone Announcement Strip */}
        <div className="border-b border-hairline bg-well pt-[var(--safe-top)] text-ink">
          <div className="mx-auto flex min-h-[34px] max-w-[1220px] items-center justify-between gap-3 px-4 py-1.5 text-[11px] sm:px-6">
            <span className="truncate font-medium tracking-[0.02em] text-[#5A5D66]">
              {SITE_CONFIG.shortChurchName} · Area 14, Lilongwe
            </span>
            {isDinnerUpcoming ? (
              <Link
                href="/dinner"
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#7A1624] transition hover:text-ink"
              >
                <span className="hidden sm:inline">
                  Year-End Youth Dinner · {DINNER_META.dateDisplay} ·{" "}
                  {DINNER_META.venue}
                </span>
                <span className="sm:hidden">Dinner · Dec 19</span>
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            ) : (
              <Link
                href="/join"
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#7A1624] transition hover:text-ink"
              >
                <span>Weekly Sabbath Fellowship</span>
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            )}
          </div>
        </div>

        {/* Tier 2: Crisp Editorial Navigation Bar */}
        <nav
          className="border-b border-hairline bg-white/95 backdrop-blur-md"
          aria-label="Primary Navigation"
        >
          <div className="mx-auto flex h-16 max-w-[1220px] items-center justify-between gap-3 px-4 sm:px-6">
            <Link href="/" className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-hairline bg-white p-0.5 sm:h-10 sm:w-10">
                <AyEmblem logoSrc={logoSrc} />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="whitespace-nowrap text-[15px] font-extrabold leading-none tracking-[-0.025em] text-ink sm:text-[17px]">
                  {SITE_CONFIG.brandName}
                </span>
                <span className="mt-1 whitespace-nowrap text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#7A7E87]">
                  {SITE_CONFIG.brandSub}
                </span>
              </span>
            </Link>

            {/* Desktop Links */}
            <div className="hidden items-center gap-1 lg:flex">
              {desktopLinks.map((item) => {
                const active = isActiveRoute(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative whitespace-nowrap rounded-full px-3.5 py-2 text-[13.5px] font-medium tracking-[-0.01em] transition ${
                      active
                        ? "bg-well font-semibold text-ink"
                        : "text-[#5A5D66] hover:bg-well/70 hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            {/* Desktop Right CTA */}
            <div className="hidden items-center gap-2.5 lg:flex">
              <Link
                href="/join"
                className="btn-ink inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold"
              >
                <span>Join Community</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Mobile & Tablet Actions */}
            <div className="flex shrink-0 items-center gap-2 lg:hidden">
              {isDinnerUpcoming && (
                <Link
                  href="/dinner"
                  className="btn-ink inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-full px-3 text-[11.5px] font-semibold"
                >
                  <span>Dinner Dec 19</span>
                </Link>
              )}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-white text-ink transition hover:bg-well"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Dropdown Drawer */}
          {mobileMenuOpen && (
            <div className="animate-fade-up border-t border-hairline bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
              <div className="grid grid-cols-2 gap-2">
                {NAV_ITEMS.map((item) => {
                  const Icon = ICON_MAP[item.icon];
                  const active = isActiveRoute(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-[13px] font-semibold transition ${
                        active
                          ? "border-ink bg-ink text-white"
                          : "border-hairline bg-paper text-ink hover:bg-well"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 opacity-80" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openWhatsAppModal("general", "Young Adults Ministry Inquiry");
                  }}
                  className="flex items-center gap-2.5 rounded-xl border border-emerald-700/25 bg-emerald-50 px-3.5 py-3 text-left text-[13px] font-semibold text-emerald-900"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-emerald-700" />
                  <span>Inquire (Maclean)</span>
                </button>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="fixed bottom-0 left-0 z-40 grid w-full grid-cols-5 gap-0.5 border-t border-hairline bg-white/95 px-1.5 pb-[calc(0.45rem+var(--safe-bottom))] pt-1.5 backdrop-blur-md md:hidden"
        aria-label="Mobile Quick Navigation"
      >
        {NAV_ITEMS.filter((i) => i.bottomBar).map((item) => {
          const Icon = ICON_MAP[item.icon];
          const active = isActiveRoute(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[46px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-semibold transition ${
                active ? "bg-well text-ink" : "text-[#6B707A] hover:text-ink"
              }`}
            >
              <Icon
                className={`h-[18px] w-[18px] ${
                  active ? "text-ink" : "text-[#7A7E87]"
                }`}
              />
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

export function Footer() {
  const { openWhatsAppModal } = useUI();

  return (
    <footer className="mt-16 border-t border-hairline bg-well text-[#5A5D66]">
      <div className="mx-auto max-w-[1220px] px-4 pb-[calc(6rem+var(--safe-bottom))] pt-12 sm:px-6 md:pb-12">
        <div className="grid grid-cols-1 gap-10 border-b border-hairline pb-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          {/* Brand Summary */}
          <div className="space-y-3.5">
            <div>
              <p className="text-lg font-extrabold tracking-[-0.02em] text-ink">
                {SITE_CONFIG.brandName}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
                {SITE_CONFIG.churchName}
              </p>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#5A5D66]">
              A young adults community in Lilongwe dedicated to honest Bible
              study, meaningful fellowship, prayer, and purposeful living.
            </p>
            <a
              href={VENUES.church.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink transition hover:text-[#7A1624]"
            >
              <MapPin className="h-3.5 w-3.5 text-gold" />
              <span>Area 14, Lilongwe · Open in Google Maps</span>
            </a>
          </div>

          {/* Column 1: Ministry */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7E87]">
              Ministry
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-[#464A54] transition hover:text-ink">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-[#464A54] transition hover:text-ink">
                  About &amp; Leadership
                </Link>
              </li>
              <li>
                <Link href="/beliefs" className="text-[#464A54] transition hover:text-ink">
                  Our Beliefs
                </Link>
              </li>
              <li>
                <Link href="/prayer" className="text-[#464A54] transition hover:text-ink">
                  Prayer Request Wall
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Gatherings */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7E87]">
              Gatherings
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/dinner"
                  className="font-semibold text-[#7A1624] transition hover:text-ink"
                >
                  Year-End Youth Dinner
                </Link>
              </li>
              <li>
                <Link href="/studies" className="text-[#464A54] transition hover:text-ink">
                  Bible Studies Archive
                </Link>
              </li>
              <li>
                <Link href="/events" className="text-[#464A54] transition hover:text-ink">
                  Events &amp; Memories
                </Link>
              </li>
              <li>
                <Link href="/join" className="text-[#464A54] transition hover:text-ink">
                  WhatsApp Community
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Direct Contact & Leaders */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7E87]">
              Contact &amp; Hub
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => openWhatsAppModal("dinner", DINNER_META.title)}
                  className="text-left text-[#464A54] transition hover:text-ink"
                >
                  Dinner RSVP · {CONTACTS.dinnerRsvp.name}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    openWhatsAppModal("general", "Young Adults Ministry Inquiry")
                  }
                  className="text-left text-[#464A54] transition hover:text-ink"
                >
                  General Inquiries · {CONTACTS.generalInquiries.name}
                </button>
              </li>
              <li className="pt-1">
                <Link
                  href="/admin"
                  className="btn-outline inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-gold" />
                  <span>Leader Hub</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 pt-6 text-xs text-[#7A7E87] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Young Adults Youth Ministry ·{" "}
            {SITE_CONFIG.shortChurchName}
          </p>
          <p>
            Anonymous Shoe Box notes &amp; session feedback go directly to
            ministry leaders.
          </p>
        </div>
      </div>
    </footer>
  );
}
