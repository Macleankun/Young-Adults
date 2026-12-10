import type { Metadata } from "next";
import QRCode from "qrcode";
import { ArrowRight, MessageCircle } from "lucide-react";
import {
  TrackedExternalLink,
  WhatsAppTriggerButton,
} from "@/components/TrackedLink";
import { CONTACTS, SITE_CONFIG } from "@/data/site";

export const metadata: Metadata = {
  title: "Join Our WhatsApp Community",
  description:
    "Connect with the Young Adults Ministry WhatsApp group at Lilongwe Central SDA Church for Bible studies, events, and daily fellowship.",
};

export default async function JoinPage() {
  const qrSvg = await QRCode.toString(SITE_CONFIG.whatsappGroupUrl, {
    type: "svg",
    margin: 1,
    color: {
      dark: "#022c22",
      light: "#ffffff",
    },
  });

  return (
    <div className="animate-fade-up mx-auto flex w-full max-w-4xl flex-col gap-7">
      <header className="border-b border-slate-800 pb-4 text-center">
        <h1 className="flex items-center justify-center gap-2.5 text-2xl font-black tracking-tight text-white sm:text-3xl">
          <MessageCircle className="h-6 w-6 text-emerald-400 sm:h-7 sm:w-7" />
          <span>Join Our WhatsApp Community</span>
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400">
          Connect with our Young Adults ministry group to stay updated on
          upcoming Bible studies, events, daily fellowship, and prayer requests.
        </p>
      </header>

      <section className="flex flex-col items-center gap-6 rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-emerald-950/60 via-slate-900 to-slate-900 p-6 shadow-2xl md:flex-row md:p-10">
        <div className="flex w-full max-w-[225px] shrink-0 flex-col items-center rounded-2xl bg-emerald-600 p-3.5 text-center shadow-xl">
          <div
            aria-label="WhatsApp Community QR Code"
            className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-white p-2.5 [&>svg]:h-full [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
          <p className="mt-2.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
            Scan with WhatsApp Camera
          </p>
        </div>

        <div className="flex flex-1 flex-col gap-4 text-center md:text-left">
          <div>
            <span className="inline-flex rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
              Official Group
            </span>
            <h2 className="mt-2 text-2xl font-black text-white">
              YOUNG ADULTS- LCC
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Scan the crisp QR code with your phone camera or tap the button
              below to join our active WhatsApp community instantly.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <TrackedExternalLink
              href={SITE_CONFIG.whatsappGroupUrl}
              eventName="whatsapp_group_join"
              targetId="join-page-primary"
              label="Joined WhatsApp Group (Join Page)"
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-emerald-400"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Join WhatsApp Group Now</span>
              <ArrowRight className="h-4 w-4" />
            </TrackedExternalLink>

            <WhatsAppTriggerButton
              mode="general"
              subject="Young Adults Ministry Inquiry"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-slate-700"
            >
              <span>Message {CONTACTS.generalInquiries.name}</span>
            </WhatsAppTriggerButton>
          </div>
        </div>
      </section>
    </div>
  );
}
