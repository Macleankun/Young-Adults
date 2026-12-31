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
    "Connect with the Young Adults Ministry WhatsApp group at Lilongwe Central SDA Church for Bible studies, events, and weekly fellowship.",
};

export default async function JoinPage() {
  const qrSvg = await QRCode.toString(SITE_CONFIG.whatsappGroupUrl, {
    type: "svg",
    margin: 1,
    color: {
      dark: "#0A0B0E",
      light: "#ffffff",
    },
  });

  return (
    <div className="flex w-full flex-1 flex-col bg-[#0A0B0E] text-white">
      <section className="relative flex flex-1 items-center py-28 sm:py-36">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(21,128,61,0.22),transparent_48%),radial-gradient(circle_at_25%_75%,rgba(184,40,30,0.16),transparent_45%)]"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-[1080px] grid-cols-1 items-center gap-12 px-5 sm:px-8 md:grid-cols-[0.85fr_1.15fr]">
          {/* Sharp White QR Frame on Obsidian Stage */}
          <div className="mx-auto flex w-full max-w-[270px] flex-col items-center border border-white/15 bg-[#12141B] p-5 text-center">
            <div
              aria-label="WhatsApp Community QR Code"
              className="flex aspect-square w-full items-center justify-center overflow-hidden bg-white p-3 [&>svg]:h-full [&>svg]:w-full"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
            <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.14em] text-white/65">
              Scan With WhatsApp Camera
            </p>
          </div>

          <div className="space-y-6 text-center md:text-left">
            <div className="space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-400">
                Official Community Group · Area 14
              </p>
              <h1 className="font-display text-5xl font-extrabold uppercase italic leading-[0.92] text-white sm:text-7xl">
                Young Adults, LCC
              </h1>
              <p className="text-sm leading-relaxed text-white/75 sm:text-base">
                Stay connected for Sabbath afternoon Bible studies, hikes,
                picnics, vespers, and prayer requests. Scan the code or tap
                below to join directly in WhatsApp.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <TrackedExternalLink
                href={SITE_CONFIG.whatsappGroupUrl}
                eventName="whatsapp_group_join"
                targetId="join-page-primary"
                label="Joined WhatsApp Group (Join Page)"
                className="btn-wa inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 px-6 text-xs font-bold uppercase tracking-[0.12em]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Join WhatsApp Group</span>
                <ArrowRight className="h-4 w-4" />
              </TrackedExternalLink>

              <WhatsAppTriggerButton
                mode="general"
                subject="Young Adults Ministry Inquiry"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-white/25 bg-white/5 px-6 text-xs font-bold uppercase tracking-[0.1em] text-white transition hover:border-white hover:bg-white hover:text-[#0A0B0E]"
              >
                <span>Message {CONTACTS.generalInquiries.name}</span>
              </WhatsAppTriggerButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
