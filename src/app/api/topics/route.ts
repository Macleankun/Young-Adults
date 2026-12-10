import { NextResponse } from "next/server";
import { createTopicSuggestion, recordAnalyticsEvent } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      topic?: unknown;
      details?: unknown;
      suggestedBy?: unknown;
    };

    if (typeof body.topic !== "string" || body.topic.trim().length < 2) {
      return NextResponse.json(
        { error: "Please enter a Bible study topic." },
        { status: 400 }
      );
    }

    const suggestion = await createTopicSuggestion({
      topic: body.topic,
      details: typeof body.details === "string" ? body.details : null,
      suggestedBy:
        typeof body.suggestedBy === "string" ? body.suggestedBy : null,
    });

    await recordAnalyticsEvent({
      eventName: "topic_suggested",
      label: `Suggested Topic: ${suggestion.topic}`,
      targetId: suggestion.id,
      path: "/studies",
    });

    return NextResponse.json({ suggestion }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/topics] error:", err);
    return NextResponse.json(
      { error: "Could not save topic suggestion." },
      { status: 500 }
    );
  }
}
