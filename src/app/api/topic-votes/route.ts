import { NextRequest, NextResponse } from "next/server";
import {
  addVotableStudyTopic,
  listVotableTopics,
  upvoteStudyTopic,
} from "@/lib/storage";

export async function GET() {
  try {
    const topics = await listVotableTopics();
    return NextResponse.json({ topics });
  } catch (err) {
    console.error("GET /api/topic-votes error:", err);
    return NextResponse.json(
      { error: "Unable to load topic ballot right now." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action?: string;
      topicId?: string;
      title?: string;
      note?: string | null;
    };

    if (body.action === "add") {
      if (!body.title || body.title.trim().length < 4) {
        return NextResponse.json(
          { error: "Please write a topic title (at least 4 characters)." },
          { status: 400 }
        );
      }
      const topics = await addVotableStudyTopic({
        title: body.title,
        note: body.note || null,
      });
      return NextResponse.json({ topics }, { status: 201 });
    }

    if (!body.topicId || typeof body.topicId !== "string") {
      return NextResponse.json(
        { error: "Missing topic ID to vote for." },
        { status: 400 }
      );
    }

    const topics = await upvoteStudyTopic(body.topicId);
    return NextResponse.json({ topics });
  } catch (err) {
    console.error("POST /api/topic-votes error:", err);
    return NextResponse.json(
      { error: "Could not save your vote right now." },
      { status: 500 }
    );
  }
}
