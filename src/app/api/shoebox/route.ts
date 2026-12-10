import { NextResponse } from "next/server";
import {
  createShoeBoxNote,
  listShoeBoxNotes,
  recordAnalyticsEvent,
  type TargetType,
} from "@/lib/storage";

function isValidTargetType(value: unknown): value is TargetType {
  return value === "study" || value === "event";
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const targetType = searchParams.get("targetType");
    const targetId = searchParams.get("targetId");

    if (!isValidTargetType(targetType) || !targetId) {
      return NextResponse.json(
        { error: "targetType ('study' | 'event') and targetId are required" },
        { status: 400 }
      );
    }

    const notes = await listShoeBoxNotes(targetType, targetId, false);
    return NextResponse.json({ notes });
  } catch (err) {
    console.error("[GET /api/shoebox] error:", err);
    return NextResponse.json({ error: "Failed to load notes" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      targetType?: unknown;
      targetId?: unknown;
      text?: unknown;
      body?: unknown;
    };

    if (
      !isValidTargetType(body.targetType) ||
      typeof body.targetId !== "string" ||
      !body.targetId.trim()
    ) {
      return NextResponse.json(
        { error: "Valid targetType and targetId are required" },
        { status: 400 }
      );
    }

    const rawText = typeof body.text === "string" ? body.text : body.body;
    const text = typeof rawText === "string" ? rawText.trim() : "";
    if (text.length < 2 || text.length > 500) {
      return NextResponse.json(
        { error: "Please enter a note between 2 and 500 characters." },
        { status: 400 }
      );
    }

    const note = await createShoeBoxNote(body.targetType, body.targetId.trim(), text);

    void recordAnalyticsEvent({
      eventName: "shoebox_submitted",
      label: `Shoe Box (${body.targetType}: ${body.targetId.trim()})`,
      targetId: body.targetId.trim(),
      path: `/${body.targetType === "study" ? "studies" : "events"}/${body.targetId.trim()}`,
    }).catch(() => {});

    return NextResponse.json({ note }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/shoebox] error:", err);
    return NextResponse.json({ error: "Failed to submit note" }, { status: 500 });
  }
}
