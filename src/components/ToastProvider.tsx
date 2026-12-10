"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { ArrowRight, CheckCircle2, MessageCircle, Star, X } from "lucide-react";
import { CONTACTS } from "@/data/site";
import { trackClick } from "@/lib/track";

type ToastVariant = "success" | "amber";

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

export type WhatsAppModalMode = "dinner" | "general";

interface WhatsAppModalState {
  open: boolean;
  mode: WhatsAppModalMode;
  subject: string;
}

interface UIContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
  openWhatsAppModal: (mode: WhatsAppModalMode, subject?: string) => void;
}

const UIContext = createContext<UIContextValue | null>(null);

export function useUI(): UIContextValue {
  const ctx = useContext(UIContext);
  if (!ctx) {
    throw new Error("useUI must be used inside UIProvider");
  }
  return ctx;
}

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [modal, setModal] = useState<WhatsAppModalState>({
    open: false,
    mode: "general",
    subject: "Young Adults Ministry Inquiry",
  });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [extraNote, setExtraNote] = useState("");
  const nameInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = "success") => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    },
    []
  );

  const openWhatsAppModal = useCallback(
    (mode: WhatsAppModalMode, subject?: string) => {
      setModal({
        open: true,
        mode,
        subject:
          subject ||
          (mode === "dinner"
            ? "End of Year Youth Dinner (Dec 19, 2026 - K40,000)"
            : "Young Adults Ministry Inquiry"),
      });
    },
    []
  );

  const closeModal = useCallback(() => {
    setModal((prev) => ({ ...prev, open: false }));
  }, []);

  useEffect(() => {
    if (!modal.open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => nameInputRef.current?.focus(), 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [modal.open, closeModal]);

  const recipient =
    modal.mode === "dinner" ? CONTACTS.dinnerRsvp : CONTACTS.generalInquiries;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    if (!cleanName || !cleanPhone) return;

    const greeting =
      modal.mode === "dinner"
        ? `Hello Gift, I would like to RSVP for: "${modal.subject}". My Name: ${cleanName}, Phone: ${cleanPhone}.${
            extraNote.trim() ? ` Note: ${extraNote.trim()}` : ""
          }`
        : `Hello Maclean, I have an inquiry regarding: "${modal.subject}". My Name: ${cleanName}, Phone: ${cleanPhone}.${
            extraNote.trim() ? ` Message: ${extraNote.trim()}` : ""
          }`;

    trackClick(
      modal.mode === "dinner"
        ? "dinner_whatsapp_rsvp"
        : "general_whatsapp_inquiry",
      {
        label:
          modal.mode === "dinner"
            ? "Dinner WhatsApp RSVP (Gift)"
            : `General Inquiry (Maclean): ${modal.subject}`,
        targetId: modal.mode === "dinner" ? "end-of-year-dinner" : "general",
      }
    );

    const url = `https://wa.me/${recipient.whatsappNumber}?text=${encodeURIComponent(
      greeting
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");

    setName("");
    setPhone("");
    setExtraNote("");
    closeModal();
    showToast(
      `Opening WhatsApp to ${recipient.name.split(" ")[0]}!`,
      "success"
    );
  };

  return (
    <UIContext.Provider value={{ showToast, openWhatsAppModal }}>
      {children}

      {/* WhatsApp RSVP / Inquiry Modal */}
      {modal.open && (
        <div
          className="fixed inset-0 z-[140] flex items-end justify-center bg-slate-950/90 p-2 backdrop-blur-md sm:items-center sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="animate-fade-up w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 bg-slate-900/95 px-5 py-4">
              <div>
                <span
                  className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                    modal.mode === "dinner"
                      ? "bg-amber-500 text-slate-950"
                      : "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  }`}
                >
                  {modal.mode === "dinner"
                    ? "Direct Dinner RSVP"
                    : "General Ministry Inquiry"}
                </span>
                <h2
                  id="wa-modal-title"
                  className="mt-1.5 text-lg font-black leading-snug text-white"
                >
                  {modal.subject}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Sends directly via WhatsApp to{" "}
                  <strong className="text-slate-200">{recipient.name}</strong> (
                  {recipient.phoneDisplay}).
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition hover:bg-slate-700 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label
                  htmlFor="wa-name"
                  className="mb-1.5 block text-xs font-bold text-slate-300"
                >
                  Your Full Name
                </label>
                <input
                  ref={nameInputRef}
                  id="wa-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Banda"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="wa-phone"
                  className="mb-1.5 block text-xs font-bold text-slate-300"
                >
                  Your Phone / WhatsApp Number
                </label>
                <input
                  id="wa-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +265 99... / 099..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="wa-note"
                  className="mb-1.5 block text-xs font-bold text-slate-300"
                >
                  {modal.mode === "dinner"
                    ? "Number of Seats / Payment Note (Optional)"
                    : "How can we help? (Optional)"}
                </label>
                <input
                  id="wa-note"
                  type="text"
                  maxLength={200}
                  value={extraNote}
                  onChange={(e) => setExtraNote(e.target.value)}
                  placeholder={
                    modal.mode === "dinner"
                      ? "e.g. 2 tickets, paying via Airtel Money"
                      : "e.g. I'd like to join the next Bible study"
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-emerald-950/50 transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                Send via WhatsApp to {recipient.name.split(" ")[0]}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Toast Container */}
      <div
        className="pointer-events-none fixed bottom-[calc(5.2rem+var(--safe-bottom))] left-3 right-3 z-[150] flex flex-col items-center gap-2 md:bottom-5 md:left-auto md:right-5 md:items-end"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`animate-fade-up pointer-events-auto flex w-full max-w-md items-center gap-2.5 rounded-xl border bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-2xl ${
              toast.variant === "amber"
                ? "border-amber-500/50"
                : "border-emerald-500/50"
            }`}
          >
            {toast.variant === "amber" ? (
              <Star className="h-4 w-4 shrink-0 fill-amber-400 text-amber-400" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </UIContext.Provider>
  );
}
