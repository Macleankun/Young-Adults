import { NextRequest, NextResponse } from "next/server";
import {
  createWeeklyCheckIn,
  getUpcomingSabbathKey,
  listWeeklyCheckIns,
  type CheckInMood,
} from "@/lib/storage";

const ALLOWED_MOODS: CheckInMood[] = [
  "grateful",
  "need-peace",
  "locked-in",
  "exhausted",
  "excited",
];

export async function GET() {
  try {
    const weekKey = getUpcomingSabbathKey();
    const checkIns = await listWeeklyCheckIns(weekKey);
    return NextResponse.json({ weekKey, checkIns });
  } catch (err) {
    console.error("GET /api/checkin error:", err);
    return NextResponse.json(
      { error: "Unable to load check-ins right now." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      mood?: string;
      authorName?: string | null;
      note?: string | null;
    };

    if (!body.mood || !ALLOWED_MOODS.includes(body.mood as CheckInMood)) {
      return NextResponse.json(
        { error: "Please select a valid check-in mood." },
        { status: 400 }
      );
    }

    const entry = await createWeeklyCheckIn({
      mood: body.mood as CheckInMood,
      authorName: body.authorName || null,
      note: body.note || null,
    });

    return NextResponse.json({ entry }, { status: 201 });
  } catch (err) {
    console.error("POST /api/checkin error:", err);
    return NextResponse.json(
      { error: "Could not save your check-in right now." },
      { status: 500 }
    );
  }
}
