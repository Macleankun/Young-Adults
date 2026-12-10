import { NextResponse } from "next/server";
import type { MinistryEvent } from "@/data/events";
import type { BibleStudy, StudyCategory } from "@/data/studies";
import type { MinistryUpdate } from "@/data/team";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  createDynamicContent,
  deleteDynamicContent,
  type DynamicContentType,
} from "@/lib/storage";

function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base || `item-${Date.now()}`;
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      contentType?: DynamicContentType;
      data?: Record<string, unknown>;
    };

    const contentType = body.contentType;
    const data = body.data || {};

    if (contentType === "update") {
      const title = String(data.title || "").trim();
      const summary = String(data.summary || "").trim();
      if (title.length < 3 || summary.length < 5) {
        return NextResponse.json(
          { error: "Title and summary are required." },
          { status: 400 }
        );
      }
      const slug = `upd-${slugify(title)}-${Date.now().toString(36)}`;
      const tone =
        data.tone === "emerald" || data.tone === "blue" ? data.tone : "amber";
      const payload: MinistryUpdate = {
        id: slug,
        badge: String(data.badge || "Ministry Update").trim(),
        tone,
        date:
          String(data.date || "").trim() ||
          new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
        title,
        summary,
        ctaLabel: String(data.ctaLabel || "Learn More").trim(),
        href: String(data.href || "/events").trim() || "/events",
      };
      const record = await createDynamicContent("update", slug, payload);
      return NextResponse.json({ record }, { status: 201 });
    }

    if (contentType === "study") {
      const title = String(data.title || "").trim();
      if (title.length < 2) {
        return NextResponse.json(
          { error: "Study title is required." },
          { status: 400 }
        );
      }
      const slug = slugify(title);
      const categoryRaw = String(data.category || "faith");
      const category: StudyCategory =
        categoryRaw === "relationships" || categoryRaw === "wellness"
          ? categoryRaw
          : "faith";
      const keyPointsRaw = String(data.keyPoints || "");
      const keyPoints = keyPointsRaw
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const isoDate =
        String(data.isoDate || "").trim() ||
        new Date().toISOString().slice(0, 10);
      const dateDisplay =
        String(data.date || "").trim() ||
        new Date(`${isoDate}T12:00:00Z`).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        });

      const payload: BibleStudy = {
        id: slug,
        title,
        subheading: String(data.subheading || "").trim(),
        topic: String(data.topic || "Bible Study").trim(),
        category,
        ledBy: String(data.ledBy || "Young Adults Team").trim(),
        date: dateDisplay,
        isoDate,
        time: String(data.time || "2:00 PM").trim(),
        location:
          String(data.location || "").trim() ||
          "Lilongwe Central SDA Church Campsite",
        verses: String(data.verses || "Psalm 119:105").trim(),
        iceBreaker:
          String(data.iceBreaker || "").trim() ||
          "What stood out most to you from this week's scripture?",
        keyPoints:
          keyPoints.length > 0
            ? keyPoints
            : ["Reflection and fellowship around God's Word."],
        googlePhotosLink: String(data.googlePhotosLink || "").trim(),
        isPopular: Boolean(data.isPopular),
      };
      const record = await createDynamicContent("study", slug, payload);
      return NextResponse.json({ record }, { status: 201 });
    }

    if (contentType === "event") {
      const title = String(data.title || "").trim();
      const description = String(data.description || "").trim();
      if (title.length < 2 || description.length < 5) {
        return NextResponse.json(
          { error: "Event title and description are required." },
          { status: 400 }
        );
      }
      const slug = slugify(title);
      const startIso =
        String(data.startIso || "").trim() ||
        new Date(Date.now() + 7 * 86400_000).toISOString();
      const dateDisplay =
        String(data.date || "").trim() ||
        new Date(startIso).toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        });

      const payload: MinistryEvent = {
        id: slug,
        title,
        category: String(data.category || "Fellowship Gathering").trim(),
        date: dateDisplay,
        startIso,
        time: String(data.time || "2:00 PM").trim(),
        location:
          String(data.location || "").trim() ||
          "Lilongwe Central Seventh-day Adventist Church",
        description,
        googlePhotosLink: String(data.googlePhotosLink || "").trim(),
        isPopular: Boolean(data.isPopular),
      };
      const record = await createDynamicContent("event", slug, payload);
      return NextResponse.json({ record }, { status: 201 });
    }

    return NextResponse.json(
      { error: "Invalid contentType" },
      { status: 400 }
    );
  } catch (err) {
    console.error("[POST /api/admin/content] error:", err);
    return NextResponse.json(
      { error: "Failed to publish content." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  await deleteDynamicContent(id);
  return NextResponse.json({ ok: true });
}
