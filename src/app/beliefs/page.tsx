import type { Metadata } from 'next';
import { BookMarked, Heart, Sparkles, Users } from 'lucide-react';
import { BELIEFS } from '@/data/team';

export const metadata: Metadata = {
  title: 'Our Beliefs & Values',
  description:
    'The foundational principles and doctrines that guide our Seventh-day Adventist young adult ministry at Lilongwe Central SDA Church.',
};

export default function BeliefsPage() {
  return (
    <div className="animate-fade-up flex flex-col gap-7">
      <header className="border-b border-slate-800 pb-4">
        <h1 className="flex items-center gap-2.5 text-2xl font-black tracking-tight text-white sm:text-3xl">
          <Heart className="h-6 w-6 text-emerald-400 sm:h-7 sm:w-7" />
          <span>Our Beliefs &amp; Values</span>
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          The foundational principles and doctrines that guide our Seventh-day Adventist young adult
          ministry.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {BELIEFS.map((belief) => (
          <article
            key={belief.title}
            className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              {belief.icon === 'bookMarked' ? (
                <BookMarked className="h-6 w-6" />
              ) : belief.icon === 'sparkles' ? (
                <Sparkles className="h-6 w-6" />
              ) : (
                <Users className="h-6 w-6" />
              )}
            </div>
            <h2 className="text-lg font-extrabold text-white">{belief.title}</h2>
            <p className="text-sm leading-relaxed text-slate-400">{belief.desc}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
