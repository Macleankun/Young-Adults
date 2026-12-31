import { NextRequest, NextResponse } from "next/server";
import {
  createCommunityPost,
  listCommunityPosts,
  type CommunityPostKind,
} from "@/lib/storage";

const VALID_KINDS: CommunityPostKind[] = [
  "book-comment",
  "book-question",
  "book-highlight",
  "ss-reflection",
  "study-icebreaker",
  "burden-basket",
];

export async function GET(req: NextRequest) {
  try {
    const kindParam = req.nextUrl.searchParams.get("kind");
    const contextId = req.nextUrl.searchParams.get("contextId") || undefined;
    const kind =
      kindParam && VALID_KINDS.includes(kindParam as CommunityPostKind)
        ? (kindParam as CommunityPostKind)
        : undefined;

    const posts = await listCommunityPosts({ kind, contextId, limit: 150 });
    return NextResponse.json({ posts });
  } catch (err) {
    console.error("GET /api/community error:", err);
    return NextResponse.json(
      { error: "Unable to load community discussions right now." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      kind?: string;
      contextId?: string;
      contextLabel?: string;
      promptQuestion?: string | null;
      authorName?: string | null;
      body?: string;
    };

    if (!body.kind || !VALID_KINDS.includes(body.kind as CommunityPostKind)) {
      return NextResponse.json({ error: "Invalid post type." }, { status: 400 });
    }
    if (!body.contextId || typeof body.contextId !== "string") {
      return NextResponse.json({ error: "Missing topic context." }, { status: 400 });
    }
    if (!body.body || body.body.trim().length < 2) {
      return NextResponse.json(
        { error: "Please write at least a couple words before posting." },
        { status: 400 }
      );
    }

    const post = await createCommunityPost({
      kind: body.kind as CommunityPostKind,
      contextId: body.contextId,
      contextLabel: body.contextLabel || body.contextId,
      promptQuestion: body.promptQuestion || null,
      authorName: body.authorName || null,
      body: body.body,
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    console.error("POST /api/community error:", err);
    return NextResponse.json(
      { error: "Could not publish your post right now." },
      { status: 500 }
    );
  }
}
