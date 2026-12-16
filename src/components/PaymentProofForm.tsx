"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  CheckCircle2,
  ImagePlus,
  MessageCircle,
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
      showToast(
        "Could not process that image. You can still submit your reference code.",
        "amber"
      );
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
      className="editorial-card scroll-mt-28 p-6 sm:p-8"
    >
      <div className="border-b border-hairline pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7E87]">
          Ticket Verification
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-[-0.025em] text-ink">
          Submit Proof of Payment
        </h2>
        <p className="mt-1 text-xs text-[#5A5D66] sm:text-sm">
          Already transferred? Log your transaction reference (and optional
          screenshot) directly into Gift&apos;s Dinner Ticket Checklist.
        </p>
      </div>

      {submittedSummary ? (
        <div className="mt-5 space-y-3 rounded-xl border border-emerald-700/25 bg-emerald-50 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" />
            <span>Payment Proof Received</span>
          </div>
          <p className="text-xs leading-relaxed text-emerald-950/80 sm:text-sm">
            Thank you, <strong>{submittedSummary.fullName}</strong>! Your proof
            for{" "}
            <strong>
              {submittedSummary.ticketsCount} ticket
              {submittedSummary.ticketsCount === 1 ? "" : "s"}
            </strong>{" "}
            (Ref:{" "}
            <code className="font-mono font-semibold">
              {submittedSummary.referenceCode}
            </code>
            ) is now in the Treasurer&apos;s checklist for verification.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <a
              href={`https://wa.me/${CONTACTS.dinnerRsvp.whatsappNumber}?text=${encodeURIComponent(
                `Hello ${CONTACTS.dinnerRsvp.name}, I just submitted my ${DINNER_META.title} proof of payment on the website.\nName: ${submittedSummary.fullName}\nTickets: ${submittedSummary.ticketsCount}\nMethod: ${submittedSummary.paymentMethod}\nRef: ${submittedSummary.referenceCode}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-wa inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Also Notify Gift on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => setSubmittedSummary(null)}
              className="btn-outline inline-flex min-h-[42px] items-center rounded-full px-4 py-2 text-xs font-semibold"
            >
              Submit Another Payment
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="payName" className="text-xs font-semibold text-ink">
                Full Name
              </label>
              <input
                id="payName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Chifundo Banda"
                className="w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-[#8A8E96] focus:border-ink focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="payPhone" className="text-xs font-semibold text-ink">
                Phone / WhatsApp Number
              </label>
              <input
                id="payPhone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +265 99..."
                className="w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-[#8A8E96] focus:border-ink focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="payTickets"
                className="text-xs font-semibold text-ink"
              >
                Tickets (K{totalKwachas})
              </label>
              <select
                id="payTickets"
                value={ticketsCount}
                onChange={(e) => setTicketsCount(Number(e.target.value))}
                className="w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:bg-white focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} Ticket{n === 1 ? "" : "s"}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="payMethod"
                className="text-xs font-semibold text-ink"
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
                className="w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:bg-white focus:outline-none"
              >
                <option value="airtel_money">Airtel Money (0984347819)</option>
                <option value="bank">Bank Transfer (1009606536)</option>
                <option value="cash">Cash to Treasurer</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="payRef" className="text-xs font-semibold text-ink">
                Transaction / Receipt Ref
              </label>
              <input
                id="payRef"
                type="text"
                required
                value={referenceCode}
                onChange={(e) => setReferenceCode(e.target.value)}
                placeholder="e.g. MP261210.1422..."
                className="w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-[#8A8E96] focus:border-ink focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="payNotes" className="text-xs font-semibold text-ink">
                Extra Guest Names or Notes (Optional)
              </label>
              <input
                id="payNotes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Paid for myself + Mercy Phiri"
                className="w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-[#8A8E96] focus:border-ink focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-ink">
                Receipt Screenshot (Optional)
              </span>
              {receiptDataUrl ? (
                <div className="flex min-h-[42px] items-center justify-between gap-2 rounded-xl border border-emerald-700/30 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                  <span className="truncate font-semibold">
                    Screenshot attached (ready)
                  </span>
                  <button
                    type="button"
                    onClick={() => setReceiptDataUrl(null)}
                    aria-label="Remove screenshot"
                    className="rounded p-1 hover:bg-emerald-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <label className="flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C8C3B8] bg-paper px-3 py-2 text-xs font-semibold text-[#5A5D66] transition hover:border-ink hover:text-ink">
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
            className="btn-ink inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold disabled:opacity-60 sm:w-auto"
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
