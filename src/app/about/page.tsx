import type { Metadata } from "next";
import { MapPin, Phone } from "lucide-react";
import { AyEmblem } from "@/components/AyEmblem";
import { TrackedExternalLink } from "@/components/TrackedLink";
import { VENUES } from "@/data/site";
import { LEADERS } from "@/data/team";
import { getResolvedAssets } from "@/lib/assets";

export const metadata: Metadata = {
  title: "About Us & Leadership Team",
  description:
    "Meet the leaders and active members serving the Young Adults Youth Ministry at Lilongwe Central SDA Church.",
};

export default function AboutPage() {
  const assets = getResolvedAssets();

  return (
    <div className="animate-fade-up flex flex-col gap-12">
      <section className="grid grid-cols-1 items-center gap-6 border-b border-hairline pb-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="flex flex-col items-start gap-4">
          <h1 className="font-heading text-3xl font-extrabold leading-tight tracking-[-0.03em] text-ink sm:text-4xl">
            About Young Adults
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-[#4E525C] sm:text-base">
            We are a group of young adults at Lilongwe Central SDA Church in
            Area 14 focused on spiritual growth, mental well-being, practical
            Bible study, and genuine community.
          </p>
          <TrackedExternalLink
            href={VENUES.church.mapsUrl}
            eventName="open_directions"
            targetId="church-about"
            label="Google Maps: Lilongwe Central SDA Church"
            className="btn-outline mt-1 inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
          >
            <MapPin className="h-4 w-4 text-gold" />
            <span>Directions to {VENUES.church.name}</span>
          </TrackedExternalLink>
        </div>

        <div className="editorial-card flex items-center gap-4 p-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-hairline bg-white p-1.5">
            <AyEmblem logoSrc={assets.logo} />
          </div>
          <div>
            <p className="font-heading text-base font-bold text-ink">
              Lilongwe Central SDA Church
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#575B64]">
              Area 14, Lilongwe. Weekly Sabbath gatherings, Bible studies, and
              youth fellowship.
            </p>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-[-0.025em] text-ink">
            Leadership &amp; Team
          </h2>
          <p className="mt-1 text-sm text-[#575B64]">
            The people who help coordinate studies, events, and communications
            for our youth ministry.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LEADERS.map((leader) => {
            const photoSrc = assets.leaders[leader.slug];
            return (
              <article
                key={leader.slug}
                className="editorial-card flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="flex h-32 items-center justify-center border-b border-hairline bg-well">
                    {photoSrc ? (
                      <img
                        src={photoSrc}
                        alt={leader.name}
                        className="h-24 w-24 rounded-full border border-hairline object-cover shadow-sm"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="font-heading flex h-18 w-18 items-center justify-center rounded-full border border-hairline bg-white px-5 py-4 text-lg font-bold text-crimson"
                      >
                        {leader.initials}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 p-5">
                    <div>
                      <h3 className="font-heading text-base font-bold text-ink">
                        {leader.name}
                      </h3>
                      <p className="mt-0.5 text-xs font-semibold text-gold">
                        {leader.role}
                      </p>
                      {leader.statusNote && (
                        <span className="mt-2 inline-block rounded-md border border-emerald-700/20 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                          {leader.statusNote}
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-[#575B64]">
                      {leader.bio}
                    </p>
                  </div>
                </div>

                {leader.phone && leader.tel && (
                  <div className="border-t border-hairline px-5 py-3.5">
                    <TrackedExternalLink
                      href={`tel:${leader.tel}`}
                      eventName="call_leader_phone"
                      targetId={leader.slug}
                      label={`Called Leader: ${leader.name}`}
                      className="btn-outline inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold tabular-nums"
                    >
                      <Phone className="h-3.5 w-3.5 text-gold" />
                      <span>{leader.phone}</span>
                    </TrackedExternalLink>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
