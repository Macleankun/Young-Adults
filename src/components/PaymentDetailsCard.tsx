"use client";

import { useState } from "react";
import { Check, Copy, Phone, Sparkles } from "lucide-react";
import { CONTACTS, DINNER_PAYMENT } from "@/data/site";
import { trackClick } from "@/lib/track";
import { useUI } from "./ToastProvider";

export function PaymentDetailsCard() {
  const { showToast } = useUI();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (
    value: string,
    label: string,
    eventName: "copy_bank_account" | "copy_airtel_money"
  ) => {
    trackClick(eventName, { label: `Copied ${label}`, targetId: value });

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const el = document.createElement("textarea");
        el.value = value;
        el.setAttribute("readonly", "");
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      setCopiedKey(eventName);
      showToast(`${label} (${value}) copied!`, "amber");
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      showToast(`${label}: ${value}`, "amber");
    }
  };

  return (
    <section
      id="payments"
      className="scroll-mt-24 rounded-2xl border border-amber-500/40 bg-slate-900 p-5 shadow-xl sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-amber-400">
            <Sparkles className="h-4 w-4" />
            Payment &amp; RSVP Details
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
            {DINNER_PAYMENT.note}
          </p>
        </div>

        <a
          href={`tel:${CONTACTS.dinnerRsvp.phoneHref}`}
          onClick={() =>
            trackClick("call_rsvp_phone", {
              label: "RSVP Phone Call (Gift Tchukambiri)",
              targetId: "payment-card",
            })
          }
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-xs font-extrabold text-amber-300 transition hover:bg-amber-500/20"
        >
          <Phone className="h-3.5 w-3.5" />
          RSVP: {CONTACTS.dinnerRsvp.phoneDisplay}
        </a>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1 rounded-xl border border-amber-500/30 bg-slate-950/85 p-4">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
            Account Name
          </span>
          <span className="text-base font-black text-white">
            {DINNER_PAYMENT.accountName}
          </span>
          <span className="text-xs text-slate-400">
            Official Dinner Treasurer · Ticket: {DINNER_PAYMENT.ticketFee}
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded-xl border border-amber-500/30 bg-slate-950/85 p-4">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
            Bank Account Number
          </span>
          <span className="font-mono text-base font-black tracking-wide text-white">
            {DINNER_PAYMENT.bankAccount}
          </span>
          <button
            type="button"
            onClick={() =>
              handleCopy(
                DINNER_PAYMENT.bankAccount,
                "Bank Account Number",
                "copy_bank_account"
              )
            }
            className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-300 transition hover:bg-amber-500/25"
          >
            {copiedKey === "copy_bank_account" ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Account Number
              </>
            )}
          </button>
        </div>

        <div className="flex flex-col gap-1.5 rounded-xl border border-amber-500/30 bg-slate-950/85 p-4">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
            Airtel Money Number
          </span>
          <span className="font-mono text-base font-black tracking-wide text-white">
            {DINNER_PAYMENT.airtelMoney}
          </span>
          <button
            type="button"
            onClick={() =>
              handleCopy(
                DINNER_PAYMENT.airtelMoney,
                "Airtel Money Number",
                "copy_airtel_money"
              )
            }
            className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-300 transition hover:bg-amber-500/25"
          >
            {copiedKey === "copy_airtel_money" ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Airtel Money
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
