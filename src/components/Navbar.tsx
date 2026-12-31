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
  Library,
  MapPin,
  Menu,
  MessageCircle,
  MessageSquare,
  Sparkles,
  Sun,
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
import { SnowToggleButton } from "./SnowfallCanvas";
import { useUI } from "./ToastProvider";

const ICON_MAP: Record<
  NavItem["icon"],
  React.ComponentType<{ className?: string }>
> = {
  home: Home,
  sun: Sun,
  library: Library,
  messageSquare: MessageSquare,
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
        {/* Top Utility Strip */}
        <div className="border-b border-hairline bg-well/95 pt-[var(--safe-top)] text-ink backdrop-blur-md">
          <div className="mx-auto flex min-h-[34px] max-w-[1180px] items-center justify-between gap-3 px-4 py-1.5 text-xs sm:px-6">
            <span className="truncate font-medium text-[#466070]">
              {SITE_CONFIG.shortChurchName}, Area 14, Lilongwe
            </span>
            {isDinnerUpcoming ? (
              <Link
                href="/dinner"
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-copper transition hover:text-ink"
              >
                <span className="hidden sm:inline">
                  Year-End Dinner on {DINNER_META.dateDisplay} at{" "}
                  {DINNER_META.venue}
                </span>
                <span className="sm:hidden">Dinner, 19 Dec</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                href="/sabbath-school"
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-copper transition hover:text-ink"
              >
                <span>Read This Week&apos;s Sabbath School Lesson</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Main Navigation Bar */}
        <nav
          className="border-b border-hairline bg-white/92 backdrop-blur-md"
          aria-label="Primary Navigation"
        >
          <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-3 px-4 sm:px-6">
            <Link href="/" className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-paper p-0.5 sm:h-10 sm:w-10">
                <AyEmblem logoSrc={logoSrc} />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="font-heading whitespace-nowrap text-[16px] font-semibold leading-none tracking-[-0.015em] text-ink sm:text-[18px]">
                  {SITE_CONFIG.brandName}
                </span>
                <span className="mt-1 whitespace-nowrap text-[11px] font-medium leading-none text-[#466070]">
                  {SITE_CONFIG.brandSub}
                </span>
              </span>
            </Link>

            {/* Desktop Links */}
            <div className="hidden items-center gap-0.5 xl:flex">
              {desktopLinks.map((item) => {
                const active = isActiveRoute(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition ${
                      active
                        ? "bg-paper font-semibold text-ink"
                        : "text-[#466070] hover:bg-paper/70 hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            {/* Desktop Right CTA */}
            <div className="hidden items-center xl:flex">
              <Link
                href="/join"
                className="btn-ink inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-[13.5px] font-semibold"
              >
                <span>Join WhatsApp</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Mobile & Tablet Actions */}
            <div className="flex shrink-0 items-center gap-2 xl:hidden">
              {isDinnerUpcoming ? (
                <Link
                  href="/dinner"
                  className="btn-ink inline-flex h-9 items-center whitespace-nowrap rounded-lg px-3 text-xs font-semibold"
                >
                  Dinner 19 Dec
                </Link>
              ) : (
                <Link
                  href="/sabbath-school"
                  className="btn-ink inline-flex h-9 items-center whitespace-nowrap rounded-lg px-3 text-xs font-semibold"
                >
                  Weekly Lesson
                </Link>
              )}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-white text-ink transition hover:bg-paper"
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
            <div className="animate-fade-up border-t border-hairline bg-white px-4 pb-5 pt-3 shadow-lg xl:hidden">
              <div className="grid grid-cols-2 gap-2">
                {NAV_ITEMS.map((item) => {
                  const Icon = ICON_MAP[item.icon];
                  const active = isActiveRoute(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-[13.5px] font-medium transition ${
                        active
                          ? "bg-ink text-white"
                          : "bg-paper text-ink hover:bg-well"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 opacity-80" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                <Link
                  href="/patch-notes"
                  className={`flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-[13.5px] font-medium transition ${
                    isActiveRoute(pathname, "/patch-notes")
                      ? "bg-ink text-white"
                      : "bg-paper text-ink hover:bg-well"
                  }`}
                >
                  <Sparkles className="h-4 w-4 shrink-0 text-copper opacity-90" />
                  <span>Patch Notes</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openWhatsAppModal("general", "Young Adults Ministry Inquiry");
                  }}
                  className="flex items-center gap-2.5 rounded-lg bg-emerald-50 px-3.5 py-2.5 text-left text-[13.5px] font-semibold text-emerald-900"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-emerald-700" />
                  <span>Ask Maclean</span>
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
              className={`flex min-h-[46px] flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-[10.5px] font-medium transition ${
                active
                  ? "bg-paper font-semibold text-ink"
                  : "text-[#466070] hover:text-ink"
              }`}
            >
              <Icon
                className={`h-[18px] w-[18px] ${
                  active ? "text-ink" : "text-[#5E7888]"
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
    <footer className="relative z-10 mt-16 border-t border-hairline bg-well text-[#466070]">
      <div className="mx-auto max-w-[1180px] px-4 pb-[calc(6rem+var(--safe-bottom))] pt-12 sm:px-6 md:pb-12">
        <div className="grid grid-cols-1 gap-10 border-b border-hairline pb-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          {/* Brand Summary */}
          <div className="space-y-3">
            <div>
              <p className="font-heading text-xl font-semibold tracking-[-0.015em] text-ink">
                {SITE_CONFIG.brandName}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#466070]">
                {SITE_CONFIG.churchName}
              </p>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#466070]">
              Young adults at Lilongwe Central SDA gathering each week for Bible
              study, prayer, and genuine fellowship.
            </p>
            <a
              href={VENUES.church.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink transition hover:text-copper"
            >
              <MapPin className="h-3.5 w-3.5 text-copper" />
              <span>Area 14, Lilongwe (Google Maps)</span>
            </a>
          </div>

          {/* Column 1: Ministry */}
          <div className="space-y-3">
            <h3 className="font-sans text-xs font-semibold text-ink">Ministry</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-[#3C5565] transition hover:text-ink">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-[#3C5565] transition hover:text-ink">
                  About &amp; Leadership
                </Link>
              </li>
              <li>
                <Link href="/beliefs" className="text-[#3C5565] transition hover:text-ink">
                  Our Beliefs
                </Link>
              </li>
              <li>
                <Link href="/prayer" className="text-[#3C5565] transition hover:text-ink">
                  Prayer Request Wall
                </Link>
              </li>
              <li>
                <Link
                  href="/patch-notes"
                  className="font-medium text-copper transition hover:text-ink"
                >
                  Patch Notes (What&apos;s New)
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Gatherings */}
          <div className="space-y-3">
            <h3 className="font-sans text-xs font-semibold text-ink">
              Gatherings
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/sabbath-school"
                  className="font-semibold text-copper transition hover:text-ink"
                >
                  Sabbath School Lessons
                </Link>
              </li>
              <li>
                <Link href="/library" className="text-[#3C5565] transition hover:text-ink">
                  Ellen G. White Library
                </Link>
              </li>
              <li>
                <Link href="/community" className="text-[#3C5565] transition hover:text-ink">
                  Community Q&amp;A Board
                </Link>
              </li>
              <li>
                <Link href="/studies" className="text-[#3C5565] transition hover:text-ink">
                  Bible Studies
                </Link>
              </li>
              <li>
                <Link href="/events" className="text-[#3C5565] transition hover:text-ink">
                  Events &amp; Photos
                </Link>
              </li>
              <li>
                <Link href="/join" className="text-[#3C5565] transition hover:text-ink">
                  WhatsApp Group
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Direct Contact & Leaders */}
          <div className="space-y-3">
            <h3 className="font-sans text-xs font-semibold text-ink">Contact</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/dinner"
                  className="text-[#3C5565] transition hover:text-ink"
                >
                  2026 Youth Dinner (Concluded)
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    openWhatsAppModal("general", "Young Adults Ministry Inquiry")
                  }
                  className="text-left text-[#3C5565] transition hover:text-ink"
                >
                  General Inquiries ({CONTACTS.generalInquiries.name})
                </button>
              </li>
              <li className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/admin"
                  className="btn-outline inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-copper" />
                  <span>Leader Hub</span>
                </Link>
                <SnowToggleButton />
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 pt-6 text-xs text-[#546E7E] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Young Adults Youth Ministry,{" "}
            {SITE_CONFIG.shortChurchName}
          </p>
          <p>
            Anonymous Shoe Box notes and ratings go directly to ministry leaders.
          </p>
        </div>
      </div>
    </footer>
  );
}
