import { NextResponse } from "next/server";
import { buildDinnerIcsContent } from "@/lib/calendar";

export async function GET() {
  const ics = buildDinnerIcsContent();
  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="young-adults-year-end-dinner-2026.ics"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
