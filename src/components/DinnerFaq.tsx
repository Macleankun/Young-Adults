"use client";

import { useState } from "react";
import { ChevronDown, Clock, HelpCircle } from "lucide-react";
import { CONTACTS, DINNER_PAYMENT } from "@/data/site";

const PROGRAM_STEPS = [
  {
    time: "6:00 PM",
    title: "Arrival, Red Carpet & Photos",
    detail: "Prompt check-in at Edge Water Court, Area 47 · Black Tie portraits.",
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
    a: `After transferring K40,000 (plus any applicable withdrawal fee) to ${DINNER_PAYMENT.accountName} (Bank: ${DINNER_PAYMENT.bankAccount} or Airtel Money: ${DINNER_PAYMENT.airtelMoney}), you can submit your transaction reference right on this page below AND/OR send the screenshot directly to Gift on WhatsApp (${CONTACTS.dinnerRsvp.phoneDisplay}).`,
  },
  {
    q: "Can I pay for multiple tickets in one transfer?",
    a: "Yes! When filling out the Proof of Payment form below (or messaging Gift on WhatsApp), select the number of tickets you paid for and list any extra guest names in the notes box.",
  },
  {
    q: "Are tickets available at the door?",
    a: "To help us finalize catering and seating at Edge Water Court, advance payment and registration are strongly encouraged. Reach out to Gift on WhatsApp first if you need last-minute confirmation.",
  },
];

export function DinnerFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Evening Program Timeline */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
        <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-amber-400">
          <Clock className="h-4 w-4" />
          Evening Program Guide
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Doors open at 6:00 PM prompt · Schedule subject to minor evening adjustments.
        </p>

        <ol className="mt-4 space-y-3 border-l border-amber-500/30 pl-4">
          {PROGRAM_STEPS.map((step) => (
            <li key={step.time} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-amber-400 bg-slate-950"
              />
              <div className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                {step.time}
              </div>
              <div className="text-sm font-extrabold text-white">{step.title}</div>
              <p className="text-xs text-slate-400">{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Collapsible FAQ Accordion */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
        <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-emerald-400">
          <HelpCircle className="h-4 w-4" />
          Frequently Asked Questions
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Quick answers about tickets, dress code, guests, and payments.
        </p>

        <div className="mt-4 space-y-2">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-extrabold text-white transition hover:text-amber-300 sm:text-sm"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                      isOpen ? "rotate-180 text-amber-400" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-800/80 px-4 py-3 text-xs leading-relaxed text-slate-300">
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
