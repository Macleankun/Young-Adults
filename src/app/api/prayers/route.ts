import { NextResponse } from "next/server";
import {
  createPrayerRequest,
  listPublicPrayers,
  recordAnalyticsEvent,
} from "@/lib/storage";

export async function GET() {
  try {
    const prayers = await listPublicPrayers();
    return NextResponse.json({ prayers });
  } catch (err) {
    console.error("[GET /api/prayers] error:", err);
    return NextResponse.json({ error: "Failed to load prayers" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      authorName?: unknown;
      requestText?: unknown;
      isPublic?: unknown;
    };

    if (
      typeof body.requestText !== "string" ||
      body.requestText.trim().length < 3
    ) {
      return NextResponse.json(
        { error: "Please write a prayer request (at least 3 characters)." },
        { status: 400 }
      );
    }

    const isPublic = body.isPublic !== false;
    const authorName =
      typeof body.authorName === "string" && body.authorName.trim()
        ? body.authorName.trim()
        : null;

    const prayer = await createPrayerRequest({
      authorName,
      requestText: body.requestText,
      isPublic,
    });

    await recordAnalyticsEvent({
      eventName: "prayer_submitted",
      label: isPublic ? "Public Prayer Request" : "Private Leader Prayer Request",
      targetId: prayer.id,
      path: "/prayer",
    });

    return NextResponse.json({ prayer }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/prayers] error:", err);
    return NextResponse.json(
      { error: "Could not submit prayer request." },
      { status: 500 }
    );
  }
}
