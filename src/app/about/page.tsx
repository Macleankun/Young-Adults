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
    <div className="animate-fade-up flex flex-col gap-16">
      <section className="grid grid-cols-1 items-center gap-8 border-b border-hairline pb-12 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="flex flex-col items-start gap-4">
          <h1 className="font-heading text-3xl font-semibold leading-tight tracking-[-0.025em] text-ink sm:text-[2.65rem]">
            About Young Adults
          </h1>
          <p className="max-w-[56ch] text-[15.5px] leading-relaxed text-[#3C5565]">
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
            <MapPin className="h-4 w-4 text-copper" />
            <span>Directions to {VENUES.church.name}</span>
          </TrackedExternalLink>
        </div>

        <div className="editorial-card flex items-center gap-4 p-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-paper p-1.5">
            <AyEmblem logoSrc={assets.logo} />
          </div>
          <div>
            <p className="font-heading text-lg font-semibold text-ink">
              Lilongwe Central SDA Church
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#466070]">
              Area 14, Lilongwe. Weekly Sabbath gatherings, Bible studies, and
              youth fellowship.
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-8 lg:grid-cols-[0.32fr_0.68fr] lg:items-start">
        <div className="space-y-2 lg:sticky lg:top-32">
          <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-ink">
            Leadership &amp; Team
          </h2>
          <p className="text-sm leading-relaxed text-[#466070]">
            The people who help coordinate studies, events, and communications
            for our youth ministry.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {LEADERS.map((leader) => {
            const photoSrc = assets.leaders[leader.slug];
            return (
              <article
                key={leader.slug}
                className="editorial-card flex flex-col justify-between p-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    {photoSrc ? (
                      <img
                        src={photoSrc}
                        alt={leader.name}
                        className="h-14 w-14 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="font-heading flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-paper text-base font-semibold text-ink"
                      >
                        {leader.initials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-heading text-lg font-semibold text-ink">
                        {leader.name}
                      </h3>
                      <p className="text-xs font-semibold text-copper">
                        {leader.role}
                      </p>
                    </div>
                  </div>

                  {leader.statusNote && (
                    <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                      {leader.statusNote}
                    </span>
                  )}

                  <p className="text-sm leading-relaxed text-[#466070]">
                    {leader.bio}
                  </p>
                </div>

                {leader.phone && leader.tel && (
                  <div className="mt-5 border-t border-hairline pt-4">
                    <TrackedExternalLink
                      href={`tel:${leader.tel}`}
                      eventName="call_leader_phone"
                      targetId={leader.slug}
                      label={`Called Leader: ${leader.name}`}
                      className="inline-flex items-center gap-2 text-xs font-semibold tabular-nums text-ink transition hover:text-copper"
                    >
                      <Phone className="h-3.5 w-3.5 text-copper" />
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
