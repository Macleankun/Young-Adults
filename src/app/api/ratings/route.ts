import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  getRatingSummary,
  hashVoterToken,
  recordAnalyticsEvent,
  upsertRating,
  type TargetType,
} from "@/lib/storage";

const VOTER_COOKIE = "ya_voter_id";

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
        { error: "targetType and targetId are required" },
        { status: 400 }
      );
    }

    const summary = await getRatingSummary(targetType, targetId);
    return NextResponse.json({ summary });
  } catch (err) {
    console.error("[GET /api/ratings] error:", err);
    return NextResponse.json({ error: "Failed to load rating" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      targetType?: unknown;
      targetId?: unknown;
      stars?: unknown;
    };

    if (
      !isValidTargetType(body.targetType) ||
      typeof body.targetId !== "string" ||
      !body.targetId.trim() ||
      typeof body.stars !== "number" ||
      body.stars < 1 ||
      body.stars > 5
    ) {
      return NextResponse.json(
        { error: "Valid targetType, targetId, and stars (1-5) are required" },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    let voterId = cookieStore.get(VOTER_COOKIE)?.value;
    let needsCookie = false;

    if (!voterId) {
      voterId = crypto.randomUUID();
      needsCookie = true;
    }

    const summary = await upsertRating(
      body.targetType,
      body.targetId.trim(),
      Math.round(body.stars),
      hashVoterToken(voterId)
    );

    void recordAnalyticsEvent({
      eventName: "rating_submitted",
      label: `Rated ${Math.round(body.stars)}★ (${body.targetId.trim()})`,
      targetId: body.targetId.trim(),
      path: `/${body.targetType === "study" ? "studies" : "events"}/${body.targetId.trim()}`,
    }).catch(() => {});

    const response = NextResponse.json({
      summary,
      userStars: Math.round(body.stars),
    });

    if (needsCookie) {
      response.cookies.set(VOTER_COOKIE, voterId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    }

    return response;
  } catch (err) {
    console.error("[POST /api/ratings] error:", err);
    return NextResponse.json({ error: "Failed to save rating" }, { status: 500 });
  }
}
