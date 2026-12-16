import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="editorial-card mx-auto my-12 flex max-w-md flex-col items-center gap-4 p-8 text-center">
      <span className="text-xs font-semibold text-gold">404</span>
      <h1 className="font-heading text-2xl font-bold text-ink">
        Page Not Found
      </h1>
      <p className="text-sm text-[#466070]">
        We couldn&apos;t find that page. Head back to the Young Adults homepage.
      </p>
      <Link
        href="/"
        className="btn-ink mt-2 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Home</span>
      </Link>
    </div>
  );
}
