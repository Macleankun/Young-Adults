import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto my-12 flex max-w-md flex-col items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center shadow-2xl">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/15 text-amber-400">
        <Sparkles className="h-6 w-6" />
      </div>
      <h1 className="text-2xl font-black text-white">Page Not Found</h1>
      <p className="text-sm text-slate-400">
        We couldn’t find that ministry page or study. Let’s get you back to the Young Adults hub.
      </p>
      <Link
        href="/"
        className="mt-2 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-black text-slate-950 transition hover:bg-amber-400"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Home</span>
      </Link>
    </div>
  );
}
