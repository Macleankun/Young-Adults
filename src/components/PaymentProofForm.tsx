"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  CheckCircle2,
  ImagePlus,
  MessageCircle,
  Receipt,
  Send,
  X,
} from "lucide-react";
import { CONTACTS, DINNER_META } from "@/data/site";
import { useUI } from "./ToastProvider";

async function compressReceiptImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        const maxSide = 900;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function PaymentProofForm() {
  const { showToast } = useUI();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [ticketsCount, setTicketsCount] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<
    "bank" | "airtel_money" | "cash"
  >("airtel_money");
  const [referenceCode, setReferenceCode] = useState("");
  const [notes, setNotes] = useState("");
  const [receiptDataUrl, setReceiptDataUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSummary, setSubmittedSummary] = useState<{
    fullName: string;
    ticketsCount: number;
    referenceCode: string;
    paymentMethod: string;
  } | null>(null);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please upload an image screenshot (JPG or PNG).", "amber");
      return;
    }
    try {
      const compressed = await compressReceiptImage(file);
      setReceiptDataUrl(compressed);
    } catch {
      showToast("Could not process that image. You can still submit your reference code.", "amber");
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          ticketsCount,
          paymentMethod,
          referenceCode,
          receiptDataUrl,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not submit proof of payment.", "amber");
        return;
      }

      setSubmittedSummary({
        fullName: fullName.trim(),
        ticketsCount,
        referenceCode: referenceCode.trim(),
        paymentMethod,
      });
      setFullName("");
      setPhone("");
      setTicketsCount(1);
      setReferenceCode("");
      setNotes("");
      setReceiptDataUrl(null);
      showToast("Proof of payment logged for Gift Tchukambiri!", "success");
    } catch {
      showToast("Network error while submitting proof of payment.", "amber");
    } finally {
      setSubmitting(false);
    }
  }

  const totalKwachas = (ticketsCount * 40000).toLocaleString();

  return (
    <section
      id="submit-payment"
      className="scroll-mt-24 rounded-2xl border border-emerald-500/35 bg-slate-900 p-5 shadow-xl sm:p-6"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-400">
          <Receipt className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-extrabold text-white">
            Submit Proof of Payment &amp; Ticket Confirmation
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Already transferred? Log your transaction reference (and optional
            screenshot) directly into Gift’s Dinner Ticket Checklist.
          </p>
        </div>
      </div>

      {submittedSummary ? (
        <div className="mt-4 space-y-3 rounded-2xl border border-emerald-500/35 bg-emerald-950/35 p-4">
          <div className="flex items-center gap-2 text-sm font-black text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
            Payment Proof Received!
          </div>
          <p className="text-xs leading-relaxed text-slate-200">
            Thank you, <strong>{submittedSummary.fullName}</strong>! Your proof
            for{" "}
            <strong>
              {submittedSummary.ticketsCount} ticket
              {submittedSummary.ticketsCount === 1 ? "" : "s"}
            </strong>{" "}
            (Ref: <code className="font-mono">{submittedSummary.referenceCode}</code>)
            is now in the Treasurer’s checklist for verification.
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={`https://wa.me/${CONTACTS.dinnerRsvp.whatsappNumber}?text=${encodeURIComponent(
                `Hello ${CONTACTS.dinnerRsvp.name}, I just submitted my ${DINNER_META.title} proof of payment on the website.\nName: ${submittedSummary.fullName}\nTickets: ${submittedSummary.ticketsCount}\nMethod: ${submittedSummary.paymentMethod}\nRef: ${submittedSummary.referenceCode}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              Also Notify Gift on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setSubmittedSummary(null)}
              className="inline-flex min-h-[40px] items-center rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700"
            >
              Submit Another Payment
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="payName"
                className="text-xs font-bold text-slate-300"
              >
                Full Name
              </label>
              <input
                id="payName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Chifundo Banda"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="payPhone"
                className="text-xs font-bold text-slate-300"
              >
                Phone / WhatsApp Number
              </label>
              <input
                id="payPhone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +265 99..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="payTickets"
                className="text-xs font-bold text-slate-300"
              >
                Tickets (K{totalKwachas})
              </label>
              <select
                id="payTickets"
                value={ticketsCount}
                onChange={(e) => setTicketsCount(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} Ticket{n === 1 ? "" : "s"}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="payMethod"
                className="text-xs font-bold text-slate-300"
              >
                Payment Method
              </label>
              <select
                id="payMethod"
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value as "bank" | "airtel_money" | "cash"
                  )
                }
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="airtel_money">Airtel Money (0984347819)</option>
                <option value="bank">Bank Transfer (1009606536)</option>
                <option value="cash">Cash to Treasurer</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="payRef"
                className="text-xs font-bold text-slate-300"
              >
                Transaction / Receipt Ref
              </label>
              <input
                id="payRef"
                type="text"
                required
                value={referenceCode}
                onChange={(e) => setReferenceCode(e.target.value)}
                placeholder="e.g. MP261210.1422..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="payNotes"
                className="text-xs font-bold text-slate-300"
              >
                Extra Guest Names or Notes (Optional)
              </label>
              <input
                id="payNotes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Paid for myself + Mercy Phiri"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold text-slate-300">
                Receipt Screenshot (Optional)
              </span>
              {receiptDataUrl ? (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-300">
                  <span className="truncate font-semibold">
                    Screenshot attached (ready)
                  </span>
                  <button
                    type="button"
                    onClick={() => setReceiptDataUrl(null)}
                    aria-label="Remove screenshot"
                    className="rounded p-1 hover:bg-slate-800"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <label className="flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-950 px-3 py-2 text-xs font-bold text-slate-300 transition hover:border-emerald-500/50 hover:text-emerald-300">
                  <ImagePlus className="h-4 w-4" />
                  <span>Attach Screenshot (JPG / PNG)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-500 disabled:opacity-60 sm:w-auto"
          >
            <Send className="h-4 w-4" />
            <span>
              {submitting ? "Submitting Proof..." : "Submit Proof of Payment"}
            </span>
          </button>
        </form>
      )}
    </section>
  );
}
