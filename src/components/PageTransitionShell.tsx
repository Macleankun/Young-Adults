"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const ROUTE_ORDER = [
  "/",
  "/sabbath-school",
  "/library",
  "/community",
  "/studies",
  "/prayer",
  "/events",
  "/beliefs",
  "/about",
  "/patch-notes",
  "/dinner",
  "/join",
];

function getRouteRank(path: string): { rootIdx: number; depth: number } {
  const clean = path === "/" ? "/" : path.replace(/\/+$/, "");
  const segments = clean === "/" ? [] : clean.split("/").filter(Boolean);
  const root = segments.length > 0 ? `/${segments[0]}` : "/";
  const idx = ROUTE_ORDER.indexOf(root);
  return { rootIdx: idx === -1 ? 99 : idx, depth: segments.length };
}

interface ClickRipple {
  id: number;
  x: number;
  y: number;
}

export function PageTransitionShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const prevPathRef = useRef<string>(pathname);
  const [transitionDir, setTransitionDir] = useState<
    "initial" | "forward" | "back"
  >("initial");
  const [sweeping, setSweeping] = useState(false);
  const [ripples, setRipples] = useState<ClickRipple[]>([]);

  // Determine directional pan whenever pathname changes
  useEffect(() => {
    const prev = prevPathRef.current;
    if (prev === pathname) return;

    const prevRank = getRouteRank(prev);
    const nextRank = getRouteRank(pathname);

    let dir: "forward" | "back" = "forward";
    if (nextRank.rootIdx === prevRank.rootIdx) {
      dir = nextRank.depth < prevRank.depth ? "back" : "forward";
    } else {
      dir = nextRank.rootIdx < prevRank.rootIdx ? "back" : "forward";
    }

    prevPathRef.current = pathname;
    setTransitionDir(dir);
    setSweeping(true);

    const timer = window.setTimeout(() => setSweeping(false), 460);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  // Tactile click ripple feedback on any interactive control across the site
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest(
        'a, button, [role="button"], [role="tab"], summary'
      );
      if (!interactive) return;

      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);

      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 420);
    };

    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const transitionClass =
    transitionDir === "forward"
      ? "animate-page-pan-forward"
      : transitionDir === "back"
        ? "animate-page-pan-back"
        : "";

  return (
    <>
      {/* Sleek Top Copper Sweep Bar During Route Navigation */}
      {sweeping && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[160] h-[2.5px] overflow-hidden"
        >
          <div className="animate-route-sweep h-full w-full bg-gradient-to-r from-copper via-[#E3855C] to-ink" />
        </div>
      )}

      {/* Subtle Tactile Click Ring Layer */}
      {ripples.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[155] overflow-hidden"
        >
          {ripples.map((r) => (
            <span
              key={r.id}
              style={{ left: r.x, top: r.y }}
              className="animate-click-ring fixed -ml-4 -mt-4 h-8 w-8 rounded-full border-2 border-copper/55 bg-copper/10"
            />
          ))}
        </div>
      )}

      {/* Directional Panning Route Wrapper */}
      <div
        key={pathname}
        className={`flex w-full flex-1 flex-col gap-14 md:gap-20 ${transitionClass}`}
      >
        {children}
      </div>
    </>
  );
}
