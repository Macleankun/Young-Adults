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
}: {
  logoSrc: string | null;
  showDinnerPill?: boolean;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { openWhatsAppModal } = useUI();

  const isHome = pathname === "/";

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const desktopLinks = NAV_ITEMS.filter((i) => i.href !== "/join");
  const isTransparent = isHome && !scrolled && !mobileMenuOpen;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 pt-[var(--safe-top)] transition-colors duration-300 ${
          isTransparent
            ? "bg-gradient-to-b from-black/85 via-black/45 to-transparent"
            : "border-b border-white/10 bg-[#0A0B0E]/95 backdrop-blur-md"
        }`}
      >
        <nav aria-label="Primary Navigation">
          <div className="mx-auto flex h-[68px] max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-8">
            {/* Brand Mark */}
            <Link href="/" className="group flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-white/95 p-0.5 ring-1 ring-white/20 transition group-hover:scale-105">
                <AyEmblem logoSrc={logoSrc} />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="font-display whitespace-nowrap text-[19px] font-extrabold uppercase leading-none tracking-[0.04em] text-white sm:text-[21px]">
                  {SITE_CONFIG.brandName}
                </span>
                <span className="mt-1 whitespace-nowrap text-[10px] font-medium uppercase leading-none tracking-[0.14em] text-white/60">
                  {SITE_CONFIG.brandSub}
                </span>
              </span>
            </Link>

            {/* Clean Underlined Desktop Links (No Pill Boxes) */}
            <div className="hidden items-center gap-5 xl:flex">
              {desktopLinks.map((item) => {
                const active = isActiveRoute(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative whitespace-nowrap py-1 text-[12.5px] font-semibold uppercase tracking-[0.08em] transition ${
                      active
                        ? "text-white"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#DC3F27]" />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Desktop Right Action */}
            <div className="hidden items-center gap-3 xl:flex">
              <Link
                href="/patch-notes"
                className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-white/65 transition hover:text-white"
              >
                What&apos;s New
              </Link>
              <Link
                href="/join"
                className="btn-copper inline-flex h-9 items-center gap-1.5 whitespace-nowrap px-4 text-[12px] font-bold uppercase tracking-[0.08em]"
              >
                <span>Join Us</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Mobile & Tablet Actions */}
            <div className="flex shrink-0 items-center gap-2.5 xl:hidden">
              <Link
                href="/sabbath-school"
                className="btn-copper inline-flex h-8 items-center whitespace-nowrap px-3 text-[11px] font-bold uppercase tracking-[0.08em]"
              >
                Lesson
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
                className="inline-flex h-9 w-9 items-center justify-center border border-white/20 bg-white/5 text-white transition hover:bg-white/15"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4 text-[#DC3F27]" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Sleek Dark Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="animate-fade-up border-t border-white/10 bg-[#0A0B0E] px-5 pb-6 pt-4 shadow-2xl xl:hidden">
              <div className="grid grid-cols-2 gap-2">
                {NAV_ITEMS.map((item) => {
                  const Icon = ICON_MAP[item.icon];
                  const active = isActiveRoute(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-2.5 border px-3.5 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.05em] transition ${
                        active
                          ? "border-[#DC3F27] bg-[#DC3F27] text-white"
                          : "border-white/10 bg-white/5 text-white/85 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 opacity-80" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                <Link
                  href="/patch-notes"
                  className={`flex items-center gap-2.5 border px-3.5 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.05em] transition ${
                    isActiveRoute(pathname, "/patch-notes")
                      ? "border-[#DC3F27] bg-[#DC3F27] text-white"
                      : "border-white/10 bg-white/5 text-white/85 hover:border-white/25 hover:text-white"
                  }`}
                >
                  <Sparkles className="h-4 w-4 shrink-0 text-[#DC3F27]" />
                  <span>Patch Notes</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openWhatsAppModal("general", "Young Adults Ministry Inquiry");
                  }}
                  className="flex items-center gap-2.5 border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2.5 text-left text-[12.5px] font-semibold uppercase tracking-[0.05em] text-emerald-200"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Ask Maclean</span>
                </button>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Sleek Dark Mobile Bottom Tab Bar */}
      <nav
        className="fixed bottom-0 left-0 z-40 grid w-full grid-cols-5 gap-0.5 border-t border-white/10 bg-[#0A0B0E]/95 px-1.5 pb-[calc(0.4rem+var(--safe-bottom))] pt-1.5 backdrop-blur-md md:hidden"
        aria-label="Mobile Quick Navigation"
      >
        {NAV_ITEMS.filter((i) => i.bottomBar).map((item) => {
          const Icon = ICON_MAP[item.icon];
          const active = isActiveRoute(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-1 px-1 py-1 text-[10px] font-semibold uppercase tracking-[0.05em] transition ${
                active ? "text-white" : "text-white/55 hover:text-white"
              }`}
            >
              <Icon
                className={`h-[17px] w-[17px] ${
                  active ? "text-[#DC3F27]" : "text-white/55"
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

export function Footer({ logoSrc }: { logoSrc?: string | null }) {
  const { openWhatsAppModal } = useUI();

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#0A0B0E] text-white/70">
      <div className="mx-auto flex max-w-[1180px] flex-col items-center gap-6 px-4 pb-[calc(5.5rem+var(--safe-bottom))] pt-14 text-center sm:px-6 md:pb-14">
        {/* Centered Emblem & Brand (MKBHD Minimal Style) */}
        <div className="flex flex-col items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-sm bg-white p-1">
            <AyEmblem logoSrc={logoSrc ?? null} />
          </span>
          <div>
            <p className="font-display text-2xl font-extrabold uppercase tracking-[0.08em] text-white">
              {SITE_CONFIG.brandName}
            </p>
            <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.16em] text-white/50">
              {SITE_CONFIG.churchName} · Area 14
            </p>
          </div>
        </div>

        {/* Clean Single-Row Utility Links */}
        <nav
          aria-label="Footer Navigation"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs font-semibold uppercase tracking-[0.08em]"
        >
          <Link href="/sabbath-school" className="text-white/75 transition hover:text-[#DC3F27]">
            Sabbath School
          </Link>
          <Link href="/library" className="text-white/75 transition hover:text-white">
            EGW Library
          </Link>
          <Link href="/studies" className="text-white/75 transition hover:text-white">
            Bible Studies
          </Link>
          <Link href="/community" className="text-white/75 transition hover:text-white">
            Q&amp;A Board
          </Link>
          <Link href="/prayer" className="text-white/75 transition hover:text-white">
            Prayer Wall
          </Link>
          <Link href="/events" className="text-white/75 transition hover:text-white">
            Events
          </Link>
          <Link href="/beliefs" className="text-white/75 transition hover:text-white">
            Beliefs
          </Link>
          <Link href="/about" className="text-white/75 transition hover:text-white">
            About
          </Link>
          <Link href="/patch-notes" className="text-[#DC3F27] transition hover:text-white">
            Patch Notes
          </Link>
          <Link href="/dinner" className="text-white/60 transition hover:text-white">
            Dinner Recap
          </Link>
        </nav>

        {/* Practical Links Row */}
        <div className="flex flex-wrap items-center justify-center gap-4 border-t border-white/10 pt-5 text-xs">
          <a
            href={VENUES.church.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-white/70 transition hover:text-white"
          >
            <MapPin className="h-3.5 w-3.5 text-[#DC3F27]" />
            <span>Area 14, Lilongwe</span>
          </a>
          <span className="text-white/25">·</span>
          <button
            type="button"
            onClick={() =>
              openWhatsAppModal("general", "Young Adults Ministry Inquiry")
            }
            className="text-white/70 transition hover:text-white"
          >
            Contact {CONTACTS.generalInquiries.name}
          </button>
          <span className="text-white/25">·</span>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-white/55 transition hover:text-white"
          >
            <BarChart3 className="h-3.5 w-3.5 text-[#DC3F27]" />
            <span>Leader Hub</span>
          </Link>
        </div>

        <p className="text-[11px] text-white/40">
          © {new Date().getFullYear()} Young Adults Youth Ministry ·{" "}
          {SITE_CONFIG.shortChurchName}
        </p>
      </div>
    </footer>
  );
}
