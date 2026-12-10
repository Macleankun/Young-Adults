import { NextResponse } from "next/server";
import { recordPageVisit } from "@/lib/storage";
import { extractVisitorInfoFromHeaders } from "@/lib/visitorInfo";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      sessionId?: unknown;
      path?: unknown;
      durationSeconds?: unknown;
    };

    const path =
      typeof body.path === "string" && body.path.startsWith("/")
        ? body.path
        : "/";

    // Never log leader dashboard visits into public visitor metrics
    if (path.startsWith("/admin")) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const sessionId =
      typeof body.sessionId === "string" && body.sessionId.trim().length >= 4
        ? body.sessionId.trim()
        : "anon";

    const durationSeconds =
      typeof body.durationSeconds === "number" && Number.isFinite(body.durationSeconds)
        ? Math.max(0, Math.min(7200, Math.round(body.durationSeconds)))
        : 0;

    const info = extractVisitorInfoFromHeaders(request.headers);

    await recordPageVisit({
      sessionId,
      path,
      durationSeconds,
      deviceType: info.deviceType,
      os: info.os,
      browser: info.browser,
      city: info.city,
      country: info.country,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[POST /api/visits] error:", err);
    return NextResponse.json({ error: "Failed to record visit" }, { status: 500 });
  }
}
