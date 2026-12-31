import { NextResponse } from "next/server";
import {
  addCommunityReaction,
  type CommunityReactionType,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

const ALLOWED: CommunityReactionType[] = ["amen", "insight", "praying"];

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { reaction?: string };
    const reaction = body.reaction as CommunityReactionType;

    if (!id || !ALLOWED.includes(reaction)) {
      return NextResponse.json(
        { error: "Invalid reaction type." },
        { status: 400 }
      );
    }

    await addCommunityReaction(id, reaction);
    return NextResponse.json({ ok: true, id, reaction });
  } catch (err) {
    console.error("POST /api/community/[id]/react error:", err);
    return NextResponse.json(
      { error: "Could not save reaction." },
      { status: 500 }
    );
  }
}
