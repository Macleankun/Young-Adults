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
      dark: "#111214",
      light: "#ffffff",
    },
  });

  return (
    <div className="animate-fade-up mx-auto flex w-full max-w-4xl flex-col gap-9">
      <header className="border-b border-hairline pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-700">
          Stay Connected
        </p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-[-0.035em] text-ink sm:text-4xl">
          Join Our{" "}
          <span className="font-serif font-normal italic">WhatsApp</span>{" "}
          Community
        </h1>
        <p className="mt-1.5 max-w-xl text-sm text-[#5A5D66]">
          Connect with our Young Adults ministry group to stay updated on
          upcoming Bible studies, events, daily fellowship, and prayer requests.
        </p>
      </header>

      <section className="editorial-card flex flex-col items-center gap-8 p-6 sm:p-10 md:flex-row">
        <div className="flex w-full max-w-[230px] shrink-0 flex-col items-center rounded-2xl border border-hairline bg-paper p-4 text-center">
          <div
            aria-label="WhatsApp Community QR Code"
            className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-hairline bg-white p-3 [&>svg]:h-full [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
          <p className="mt-3 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#5A5D66]">
            Scan with WhatsApp Camera
          </p>
        </div>

        <div className="flex flex-1 flex-col gap-5 text-center md:text-left">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
              Official Group
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.025em] text-ink">
              YOUNG ADULTS — LCC
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5A5D66]">
              Scan the QR code with your phone camera or tap the button below to
              join our active WhatsApp community immediately.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <TrackedExternalLink
              href={SITE_CONFIG.whatsappGroupUrl}
              eventName="whatsapp_group_join"
              targetId="join-page-primary"
              label="Joined WhatsApp Group (Join Page)"
              className="btn-wa inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Join WhatsApp Group</span>
              <ArrowRight className="h-4 w-4" />
            </TrackedExternalLink>

            <WhatsAppTriggerButton
              mode="general"
              subject="Young Adults Ministry Inquiry"
              className="btn-outline inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
            >
              <span>Message {CONTACTS.generalInquiries.name}</span>
            </WhatsAppTriggerButton>
          </div>
        </div>
      </section>
    </div>
  );
}
