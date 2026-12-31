import { NextResponse } from "next/server";
import { COMMUNITY_POLLS, getPollById } from "@/data/polls";
import { castPollVote, getAllPollTallies } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const tallies = await getAllPollTallies(COMMUNITY_POLLS.map((p) => p.id));
    return NextResponse.json({ tallies });
  } catch (err) {
    console.error("GET /api/polls error:", err);
    return NextResponse.json(
      { error: "Could not load community polls." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      pollId?: string;
      optionIdx?: number;
    };
    const pollId = typeof body.pollId === "string" ? body.pollId.trim() : "";
    const optionIdx =
      typeof body.optionIdx === "number" ? Math.floor(body.optionIdx) : -1;

    const poll = getPollById(pollId);
    if (!poll || optionIdx < 0 || optionIdx >= poll.options.length) {
      return NextResponse.json(
        { error: "Invalid poll choice." },
        { status: 400 }
      );
    }

    await castPollVote(poll.id, optionIdx);
    const tallies = await getAllPollTallies([poll.id]);
    return NextResponse.json({
      pollId: poll.id,
      counts: tallies[poll.id] || poll.options.map(() => 0),
    });
  } catch (err) {
    console.error("POST /api/polls error:", err);
    return NextResponse.json(
      { error: "Could not record your vote." },
      { status: 500 }
    );
  }
}
