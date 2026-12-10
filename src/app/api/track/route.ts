import { NextResponse } from "next/server";
import { recordAnalyticsEvent } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      eventName?: unknown;
      label?: unknown;
      targetId?: unknown;
      path?: unknown;
    };

    if (typeof body.eventName !== "string" || body.eventName.trim().length < 2) {
      return NextResponse.json({ error: "Invalid eventName" }, { status: 400 });
    }

    await recordAnalyticsEvent({
      eventName: body.eventName.trim(),
      label: typeof body.label === "string" ? body.label.trim() : null,
      targetId: typeof body.targetId === "string" ? body.targetId.trim() : null,
      path: typeof body.path === "string" ? body.path.trim() : null,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[POST /api/track] error:", err);
    return NextResponse.json({ error: "Failed to track event" }, { status: 500 });
  }
}
