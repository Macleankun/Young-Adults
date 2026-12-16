"use client";

import { useState } from "react";
import { Check, Copy, Phone } from "lucide-react";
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
      className="editorial-card scroll-mt-28 p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
            Direct Ticket Payment
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-[-0.025em] text-ink">
            Payment &amp; RSVP Details
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#5A5D66] sm:text-sm">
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
          className="btn-outline inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"
        >
          <Phone className="h-3.5 w-3.5 text-gold" />
          <span>RSVP: {CONTACTS.dinnerRsvp.phoneDisplay}</span>
        </a>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="flex flex-col justify-between gap-1.5 rounded-xl border border-hairline bg-paper p-4">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7A7E87]">
            Account Name
          </span>
          <span className="text-lg font-bold tracking-[-0.02em] text-ink">
            {DINNER_PAYMENT.accountName}
          </span>
          <span className="text-xs text-[#5A5D66]">
            Official Dinner Treasurer · Ticket:{" "}
            <strong className="font-semibold text-ink">
              {DINNER_PAYMENT.ticketFee}
            </strong>
          </span>
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-xl border border-hairline bg-paper p-4">
          <div>
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7A7E87]">
              Bank Account Number
            </span>
            <div className="mt-1 font-mono text-lg font-bold tracking-wide text-ink">
              {DINNER_PAYMENT.bankAccount}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              handleCopy(
                DINNER_PAYMENT.bankAccount,
                "Bank Account Number",
                "copy_bank_account"
              )
            }
            className="btn-outline inline-flex w-fit items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
          >
            {copiedKey === "copy_bank_account" ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#5A5D66]" />
                <span>Copy Account Number</span>
              </>
            )}
          </button>
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-xl border border-hairline bg-paper p-4">
          <div>
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7A7E87]">
              Airtel Money Number
            </span>
            <div className="mt-1 font-mono text-lg font-bold tracking-wide text-ink">
              {DINNER_PAYMENT.airtelMoney}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              handleCopy(
                DINNER_PAYMENT.airtelMoney,
                "Airtel Money Number",
                "copy_airtel_money"
              )
            }
            className="btn-outline inline-flex w-fit items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
          >
            {copiedKey === "copy_airtel_money" ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#5A5D66]" />
                <span>Copy Airtel Money</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
