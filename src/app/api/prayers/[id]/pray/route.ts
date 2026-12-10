import { NextResponse } from "next/server";
import { incrementPrayerCount, recordAnalyticsEvent } from "@/lib/storage";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const prayedCount = await incrementPrayerCount(id);
    if (prayedCount === null) {
      return NextResponse.json({ error: "Prayer not found" }, { status: 404 });
    }

    await recordAnalyticsEvent({
      eventName: "prayer_prayed",
      label: 'Tapped "I Prayed"',
      targetId: id,
      path: "/prayer",
    });

    return NextResponse.json({ prayedCount });
  } catch (err) {
    console.error("[POST /api/prayers/[id]/pray] error:", err);
    return NextResponse.json(
      { error: "Failed to record prayer." },
      { status: 500 }
    );
  }
}
