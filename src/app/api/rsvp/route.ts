import { NextRequest, NextResponse } from "next/server";
import {
  addWeeklyRsvp,
  getUpcomingSabbathKey,
  getWeeklyRsvpSummary,
} from "@/lib/storage";

export async function GET() {
  try {
    const summary = await getWeeklyRsvpSummary(getUpcomingSabbathKey());
    return NextResponse.json(summary);
  } catch (err) {
    console.error("GET /api/rsvp error:", err);
    return NextResponse.json(
      { error: "Unable to load Sabbath RSVP count." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { guests?: number };
    const guests: 1 | 2 = body.guests === 2 ? 2 : 1;
    const summary = await addWeeklyRsvp(guests);
    return NextResponse.json(summary, { status: 201 });
  } catch (err) {
    console.error("POST /api/rsvp error:", err);
    return NextResponse.json(
      { error: "Could not record your Sabbath RSVP." },
      { status: 500 }
    );
  }
}
