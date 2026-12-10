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
    "Meet the leaders and dedicated members serving the Young Adults Youth Ministry at Lilongwe Central SDA Church.",
};

const ACCENT_BANNER: Record<(typeof LEADERS)[number]["accent"], string> = {
  amber: "from-amber-500/25 via-slate-900 to-slate-900",
  emerald: "from-emerald-500/25 via-slate-900 to-slate-900",
  blue: "from-blue-500/25 via-slate-900 to-slate-900",
  purple: "from-purple-500/25 via-slate-900 to-slate-900",
};

const ACCENT_AVATAR: Record<(typeof LEADERS)[number]["accent"], string> = {
  amber: "border-amber-500/45 bg-amber-500/15 text-amber-300",
  emerald: "border-emerald-500/45 bg-emerald-500/15 text-emerald-300",
  blue: "border-blue-500/45 bg-blue-500/15 text-blue-300",
  purple: "border-purple-500/45 bg-purple-500/15 text-purple-300",
};

export default function AboutPage() {
  const assets = getResolvedAssets();

  return (
    <div className="animate-fade-up flex flex-col gap-8">
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 px-5 py-10 text-center shadow-2xl sm:rounded-3xl sm:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(59,130,246,0.16),transparent_55%),radial-gradient(circle_at_85%_75%,rgba(245,158,11,0.1),transparent_55%),linear-gradient(180deg,rgba(15,23,42,0.5),rgba(2,6,23,0.94))]"
        />
        <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center gap-3.5">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-amber-500/50 bg-black p-1 shadow-xl">
            <AyEmblem logoSrc={assets.logo} />
          </div>
          <span className="rounded-full border border-blue-500/30 bg-blue-500/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-blue-400">
            Who We Are
          </span>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
            About <span className="gradient-amber">Young Adults</span>
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            We are a passionate group of young people committed to fostering
            spiritual growth, mental well-being, and a strong sense of community
            within our local church.
          </p>
          <TrackedExternalLink
            href={VENUES.church.mapsUrl}
            eventName="open_directions"
            targetId="church-about"
            label="Google Maps: Lilongwe Central SDA Church"
            className="mt-1 inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-xs font-extrabold text-amber-300 transition hover:bg-amber-500/20"
          >
            <MapPin className="h-4 w-4" />
            <span>Directions to {VENUES.church.name}</span>
          </TrackedExternalLink>
        </div>
      </section>

      <section className="flex flex-col gap-5">
        <div className="text-center">
          <h2 className="text-2xl font-black text-white">
            Meet Our Leaders &amp; Team
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            The dedicated individuals who guide, organize, and serve within our
            youth ministry.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LEADERS.map((leader) => {
            const photoSrc = assets.leaders[leader.slug];
            return (
              <article
                key={leader.slug}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl"
              >
                <div>
                  <div
                    className={`flex h-36 items-center justify-center bg-gradient-to-b ${ACCENT_BANNER[leader.accent]}`}
                  >
                    {photoSrc ? (
                      <img
                        src={photoSrc}
                        alt={leader.name}
                        className="h-24 w-24 rounded-full border-2 border-white/20 object-cover shadow-lg"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className={`flex h-20 w-20 items-center justify-center rounded-full border-2 text-2xl font-black tracking-tight shadow-lg ${ACCENT_AVATAR[leader.accent]}`}
                      >
                        {leader.initials}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2.5 p-5">
                    <div>
                      <h3 className="text-lg font-extrabold text-white">
                        {leader.name}
                      </h3>
                      <p className="mt-0.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
                        {leader.role}
                      </p>
                      {leader.statusNote && (
                        <span className="mt-2 inline-block rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                          {leader.statusNote}
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-slate-400">
                      {leader.bio}
                    </p>
                  </div>
                </div>

                {leader.phone && leader.tel && (
                  <div className="px-5 pb-5">
                    <TrackedExternalLink
                      href={`tel:${leader.tel}`}
                      eventName="call_leader_phone"
                      targetId={leader.slug}
                      label={`Called Leader: ${leader.name}`}
                      className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs font-extrabold text-amber-400 transition hover:bg-amber-500/20"
                    >
                      <Phone className="h-3.5 w-3.5" />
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
