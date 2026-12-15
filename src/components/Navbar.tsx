"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Calendar,
  HandHeart,
  Heart,
  Home,
  Menu,
  MessageCircle,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { DINNER_META, NAV_ITEMS, SITE_CONFIG, type NavItem } from "@/data/site";
import { AyEmblem } from "./AyEmblem";
import { useUI } from "./ToastProvider";

const ICON_MAP: Record<NavItem["icon"], React.ComponentType<{ className?: string }>> = {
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

  return (
    <>
      <nav
        className="fixed left-0 top-0 z-40 w-full border-b border-slate-800 bg-slate-950/92 pt-[var(--safe-top)] backdrop-blur-lg"
        aria-label="Primary Navigation"
      >
        <div className="mx-auto flex h-[4.35rem] max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 md:h-20">
          <Link href="/" className="flex min-w-0 items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-amber-500/55 bg-black p-0.5 shadow-md sm:h-10 sm:w-10">
              <AyEmblem logoSrc={logoSrc} />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="whitespace-nowrap text-base font-black leading-none tracking-tight text-white sm:text-lg">
                {SITE_CONFIG.brandName}
              </span>
              <span className="mt-0.5 whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.12em] text-amber-500 sm:mt-1 sm:text-[10px]">
                {SITE_CONFIG.brandSub}
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-0.5 lg:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = ICON_MAP[item.icon];
              const active = isActiveRoute(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-bold transition ${
                    active
                      ? "bg-slate-800 text-amber-400"
                      : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Mobile & Tablet Actions */}
          <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
            {isDinnerUpcoming && (
              <Link
                href="/dinner"
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-r from-amber-500 to-amber-400 px-2.5 py-1.5 text-[11px] font-black text-slate-950 shadow-md shadow-amber-500/20 sm:px-3 sm:text-xs"
              >
                <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                Dinner Dec 19
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-200"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="animate-fade-up border-b border-slate-800 bg-slate-900 px-3.5 pb-5 pt-3 shadow-2xl lg:hidden">
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const Icon = ICON_MAP[item.icon];
                const active = isActiveRoute(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm font-bold transition ${
                      active
                        ? "border-amber-500/40 bg-amber-500/15 text-amber-400"
                        : "border-slate-800 bg-slate-950/60 text-slate-300"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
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
                className="flex items-center gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-3 text-left text-sm font-bold text-emerald-300"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>Inquire (Maclean)</span>
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="fixed bottom-0 left-0 z-40 grid w-full grid-cols-5 gap-0.5 border-t border-slate-800 bg-slate-950/95 px-1.5 pb-[calc(0.45rem+var(--safe-bottom))] pt-1.5 backdrop-blur-lg md:hidden"
        aria-label="Mobile Quick Navigation"
      >
        {NAV_ITEMS.filter((i) => i.bottomBar).map((item) => {
          const Icon = ICON_MAP[item.icon];
          const active = isActiveRoute(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[46px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-bold transition ${
                active
                  ? "bg-amber-500/15 text-amber-400"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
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
    <footer className="mt-10 border-t border-slate-800 px-4 pb-[calc(5.8rem+var(--safe-bottom))] pt-8 text-center text-xs text-slate-500 md:pb-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-3">
        <p className="text-slate-400">
          <strong className="text-slate-200">Young Adults Youth Ministry</strong> ·{" "}
          {SITE_CONFIG.churchName}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="font-semibold text-slate-400 transition hover:text-amber-400"
            >
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() =>
              openWhatsAppModal("general", "Young Adults Ministry Inquiry")
            }
            className="font-semibold text-slate-400 transition hover:text-emerald-400"
          >
            Inquire (Maclean)
          </button>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 font-semibold text-slate-500 transition hover:text-amber-400"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Leader Analytics
          </Link>
        </div>

        <p className="text-[11px] text-slate-600">
          Anonymous Shoe Box questions &amp; session ratings are delivered to ministry
          leaders.
        </p>
      </div>
    </footer>
  );
}
