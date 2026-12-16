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
      dark: "#141518",
      light: "#ffffff",
    },
  });

  return (
    <div className="animate-fade-up mx-auto flex w-full max-w-4xl flex-col gap-9">
      <header className="border-b border-hairline pb-5">
        <h1 className="font-heading text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
          Join Our WhatsApp Community
        </h1>
        <p className="mt-1.5 max-w-xl text-sm text-[#575B64]">
          Stay in the loop on upcoming Bible studies, dinner updates, church
          events, and prayer requests.
        </p>
      </header>

      <section className="editorial-card flex flex-col items-center gap-8 p-6 sm:p-9 md:flex-row">
        <div className="flex w-full max-w-[225px] shrink-0 flex-col items-center rounded-xl border border-hairline bg-paper p-4 text-center">
          <div
            aria-label="WhatsApp Community QR Code"
            className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg border border-hairline bg-white p-3 [&>svg]:h-full [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
          <p className="mt-2.5 text-xs font-medium text-[#575B64]">
            Scan with WhatsApp Camera
          </p>
        </div>

        <div className="flex flex-1 flex-col gap-5 text-center md:text-left">
          <div>
            <span className="text-xs font-semibold text-emerald-700">
              Official WhatsApp Group
            </span>
            <h2 className="font-heading mt-1 text-2xl font-bold tracking-[-0.02em] text-ink">
              YOUNG ADULTS, LCC
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#575B64]">
              Scan the QR code with your phone camera or tap the button below to
              open the group invite directly in WhatsApp.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <TrackedExternalLink
              href={SITE_CONFIG.whatsappGroupUrl}
              eventName="whatsapp_group_join"
              targetId="join-page-primary"
              label="Joined WhatsApp Group (Join Page)"
              className="btn-wa inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Join WhatsApp Group</span>
              <ArrowRight className="h-4 w-4" />
            </TrackedExternalLink>

            <WhatsAppTriggerButton
              mode="general"
              subject="Young Adults Ministry Inquiry"
              className="btn-outline inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
            >
              <span>Message {CONTACTS.generalInquiries.name}</span>
            </WhatsAppTriggerButton>
          </div>
        </div>
      </section>
    </div>
  );
}
