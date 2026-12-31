"use client";

import { useEffect, useState } from "react";
import { Download, Share, WifiOff, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "ya_pwa_prompt_dismissed_at_v1";
const DISMISS_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

export function PwaOfflineManager() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    // Register offline reading Service Worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Silent failure if SW blocked
      });
    }

    // Track online/offline status gently
    setIsOffline(!navigator.onLine);
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    // Check if already installed as standalone PWA or recently dismissed
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;

    let recentlyDismissed = false;
    try {
      const raw = window.localStorage.getItem(DISMISS_KEY);
      if (raw && Date.now() - Number(raw) < DISMISS_TTL_MS) {
        recentlyDismissed = true;
      }
    } catch {
      // ignore
    }

    if (!isStandalone && !recentlyDismissed) {
      setDismissed(false);
      // Detect iOS Safari (no beforeinstallprompt event)
      const ua = window.navigator.userAgent;
      const isIos =
        /iPad|iPhone|iPod/.test(ua) &&
        !(window as unknown as { MSStream?: unknown }).MSStream;
      if (isIos) {
        // Wait gently before showing iOS home-screen hint
        const t = window.setTimeout(() => setShowIosHint(true), 7000);
        return () => {
          window.clearTimeout(t);
          window.removeEventListener("offline", handleOffline);
          window.removeEventListener("online", handleOnline);
        };
      }
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (!recentlyDismissed) {
        setDismissed(false);
      }
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setDismissed(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    setShowIosHint(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore
    }
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
        setDismissed(true);
      }
    } catch {
      // ignore
    }
  };

  return (
    <>
      {/* Subtle Offline Reading Mode Pill */}
      {isOffline && (
        <div
          role="status"
          className="fixed left-1/2 top-20 z-[136] flex -translate-x-1/2 items-center gap-2 border border-[#F2A154]/45 bg-[#0A0B0E]/95 px-4 py-2 text-xs font-semibold text-[#F2A154] shadow-xl backdrop-blur-md"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" />
          <span>
            Offline mode · Opened Sabbath School lessons &amp; EGW books stay
            readable
          </span>
        </div>
      )}

      {/* Gentle Home-Screen Install Banner (Only shown on eligible installable devices) */}
      {!dismissed && (deferredPrompt || showIosHint) && (
        <aside
          aria-label="Add Young Adults App to Home Screen"
          className="animate-modal-pop fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] right-3 z-[134] w-[300px] max-w-[calc(100vw-1.5rem)] border border-[#F2A154]/35 bg-[#0A0B0E]/95 p-4 text-white shadow-2xl backdrop-blur-md md:bottom-4 md:right-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#F2A154]">
                Offline-Ready App
              </p>
              <h3 className="font-display mt-0.5 text-lg font-extrabold uppercase italic leading-tight text-white">
                Add to Home Screen
              </h3>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss install prompt"
              className="p-1 text-white/50 transition hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-1.5 text-xs leading-relaxed text-white/70">
            {deferredPrompt
              ? "Install LCC Young Adults for instant access and offline reading of Sabbath School & all 18 EGW books in church."
              : "Tap Share below, then \"Add to Home Screen\" to read Sabbath School & EGW books even when mobile data drops."}
          </p>

          {deferredPrompt ? (
            <button
              type="button"
              onClick={() => void handleInstall()}
              className="btn-copper mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Install App</span>
            </button>
          ) : (
            <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#F2A154]">
              <Share className="h-3.5 w-3.5" />
              <span>Safari Share → Add to Home Screen</span>
            </div>
          )}
        </aside>
      )}
    </>
  );
}
