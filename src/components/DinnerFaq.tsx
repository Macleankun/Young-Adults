"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { CONTACTS, DINNER_PAYMENT } from "@/data/site";

const PROGRAM_STEPS = [
  {
    time: "6:00 PM",
    title: "Arrival, Red Carpet & Photos",
    detail:
      "Prompt check-in at Edge Water Court, Area 47 · Black Tie portraits.",
  },
  {
    time: "6:45 PM",
    title: "Welcome, Prayer & Dinner Fellowship",
    detail: "Opening devotion, dinner service, and live background music.",
  },
  {
    time: "7:45 PM",
    title: "Purpose Talk · Samuel Chiwanda",
    detail: "An inspiring, real talk to challenge and prepare you for 2027.",
  },
  {
    time: "8:45 PM",
    title: "Live Music & Youth Awards",
    detail: "Celebrating treasured moments and honouring outstanding youth.",
  },
  {
    time: "9:30 PM",
    title: "Guest Speech · Pastor Dingani Mfune",
    detail: "A powerful closing word for the year.",
  },
  {
    time: "10:30 PM",
    title: "Group Photos & Closing (11:00 PM)",
    detail: "Final fellowship, portraits, and safe departures.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Can I invite a friend who isn't a church member?",
    a: "Yes! Everyone is warmly welcome — “Don't come alone, bring your people!” Just make sure each guest registers via the Google Form and secures their K40,000 ticket in advance.",
  },
  {
    q: "Where do I send my proof of payment?",
    a: `After transferring K40,000 (plus any applicable withdrawal fee) to ${DINNER_PAYMENT.accountName} (Bank: ${DINNER_PAYMENT.bankAccount} or Airtel Money: ${DINNER_PAYMENT.airtelMoney}), you can submit your transaction reference right on this page AND/OR send the screenshot directly to Gift on WhatsApp (${CONTACTS.dinnerRsvp.phoneDisplay}).`,
  },
  {
    q: "Can I pay for multiple tickets in one transfer?",
    a: "Yes! When filling out the Proof of Payment form above (or messaging Gift on WhatsApp), select the number of tickets you paid for and list any extra guest names in the notes box.",
  },
  {
    q: "Are tickets available at the door?",
    a: "To help us finalize catering and seating at Edge Water Court, advance payment and registration are strongly encouraged. Reach out to Gift on WhatsApp first if you need last-minute confirmation.",
  },
];

export function DinnerFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Evening Program Timeline */}
      <section className="editorial-card p-6 sm:p-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
          Schedule
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-[-0.025em] text-ink">
          Evening Program Guide
        </h2>
        <p className="mt-1 text-xs text-[#5A5D66]">
          Doors open at 6:00 PM prompt · Schedule subject to minor evening
          adjustments.
        </p>

        <ol className="mt-5 space-y-4 border-l border-hairline pl-5">
          {PROGRAM_STEPS.map((step) => (
            <li key={step.time} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-ink"
              />
              <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-gold">
                {step.time}
              </div>
              <div className="mt-0.5 text-sm font-bold text-ink">
                {step.title}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-[#5A5D66]">
                {step.detail}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Collapsible FAQ Accordion */}
      <section className="editorial-card p-6 sm:p-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7E87]">
          Common Questions
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-[-0.025em] text-ink">
          Frequently Asked Questions
        </h2>
        <p className="mt-1 text-xs text-[#5A5D66]">
          Quick answers about tickets, guests, and payments.
        </p>

        <div className="mt-5 divide-y divide-hairline border-y border-hairline">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 py-3.5 text-left text-xs font-semibold text-ink transition hover:text-gold sm:text-sm"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#7A7E87] transition-transform ${
                      isOpen ? "rotate-180 text-ink" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="pb-4 pr-4 text-xs leading-relaxed text-[#5A5D66] sm:text-[13px]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
