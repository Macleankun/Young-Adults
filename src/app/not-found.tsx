import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="editorial-card mx-auto my-12 flex max-w-md flex-col items-center gap-4 p-8 text-center">
      <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-gold">
        404 · Not Found
      </span>
      <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-ink">
        Page Not Found
      </h1>
      <p className="text-sm text-[#5A5D66]">
        We couldn&apos;t find that ministry page or study. Let&apos;s get you
        back to the Young Adults hub.
      </p>
      <Link
        href="/"
        className="btn-ink mt-2 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Home</span>
      </Link>
    </div>
  );
}
