import { NextRequest, NextResponse } from "next/server";
import { createCommunityReply } from "@/lib/storage";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json({ error: "Missing post ID." }, { status: 400 });
    }

    const body = (await req.json()) as {
      authorName?: string | null;
      body?: string;
    };

    if (!body.body || body.body.trim().length < 2) {
      return NextResponse.json(
        { error: "Please write a reply before posting." },
        { status: 400 }
      );
    }

    const reply = await createCommunityReply({
      parentId: id,
      authorName: body.authorName || null,
      body: body.body,
    });

    return NextResponse.json({ reply }, { status: 201 });
  } catch (err) {
    console.error("POST /api/community/[id]/reply error:", err);
    return NextResponse.json(
      { error: "Could not save your reply right now." },
      { status: 500 }
    );
  }
}
