"use client";

import { useEffect, useRef, useState } from "react";

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  opacity: number;
  layer: 0 | 1 | 2;
}

const STORAGE_KEY = "ya_snow_enabled_v1";

export function SnowfallCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "0") setEnabled(false);
    } catch {
      // ignore
    }

    const onToggle = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      if (typeof detail === "boolean") setEnabled(detail);
    };
    window.addEventListener("ya-snow-toggle", onToggle);
    return () => window.removeEventListener("ya-snow-toggle", onToggle);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const createFlake = (randomY: boolean): Flake => {
      const roll = Math.random();
      const layer: 0 | 1 | 2 = roll < 0.48 ? 0 : roll < 0.84 ? 1 : 2;
      const r =
        layer === 0
          ? 1.2 + Math.random() * 1.1
          : layer === 1
          ? 2.2 + Math.random() * 1.6
          : 3.6 + Math.random() * 2.2;
      const speedY =
        layer === 0
          ? 18 + Math.random() * 16
          : layer === 1
          ? 34 + Math.random() * 22
          : 54 + Math.random() * 26;

      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12 - Math.random() * 40,
        r,
        speedY,
        driftAmp: 12 + Math.random() * 24,
        driftFreq: 0.35 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        opacity:
          layer === 0
            ? 0.52 + Math.random() * 0.22
            : layer === 1
            ? 0.78 + Math.random() * 0.18
            : 0.88 + Math.random() * 0.12,
        layer,
      };
    };

    let flakes: Flake[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 640 ? 48 : width < 1100 ? 72 : 96;
      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () => createFlake(true));
      } else if (flakes.length < targetCount) {
        while (flakes.length < targetCount) flakes.push(createFlake(true));
      } else if (flakes.length > targetCount) {
        flakes = flakes.slice(0, targetCount);
      }
    };

    resize();
    window.addEventListener("resize", resize);

    let lastTime = performance.now();

    const frame = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = window.requestAnimationFrame(frame);
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt;
        const swayX = Math.sin(t * f.driftFreq + f.phase) * f.driftAmp * dt;
        f.x += swayX + (f.layer === 2 ? 7 : 3) * dt;

        if (f.y > height + 14) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x > width + 14) f.x = -10;
        if (f.x < -14) f.x = width + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);

        if (f.layer === 0) {
          // Subtle cool-frost distant flake visible on both mist and white cards
          ctx.fillStyle = `rgba(116, 152, 178, ${f.opacity * 0.42})`;
          ctx.fill();
        } else {
          // Soft crisp snow crystal with delicate glacial shadow so it shows on white cards too
          ctx.shadowColor = "rgba(16, 44, 61, 0.22)";
          ctx.shadowBlur = f.layer === 2 ? 5 : 3;
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
}

export function SnowToggleButton() {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "0") setEnabled(false);
    } catch {
      // ignore
    }
  }, []);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent("ya-snow-toggle", { detail: next }));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="btn-outline inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
    >
      <span>Snowfall: {enabled ? "On" : "Off"}</span>
    </button>
  );
}
