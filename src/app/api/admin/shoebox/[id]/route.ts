import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  deleteShoeBoxNote,
  updateShoeBoxNote,
  type ShoeBoxStatus,
} from "@/lib/storage";

const VALID_STATUSES: ShoeBoxStatus[] = ["visible", "hidden", "answered"];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      status?: unknown;
      leaderReply?: unknown;
    };

    const patch: { status?: ShoeBoxStatus; leaderReply?: string | null } = {};
    if (
      typeof body.status === "string" &&
      VALID_STATUSES.includes(body.status as ShoeBoxStatus)
    ) {
      patch.status = body.status as ShoeBoxStatus;
    }
    if (body.leaderReply === null || typeof body.leaderReply === "string") {
      patch.leaderReply =
        typeof body.leaderReply === "string"
          ? body.leaderReply.trim().slice(0, 600) || null
          : null;
    }

    const updated = await updateShoeBoxNote(id, patch);
    if (!updated) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }
    return NextResponse.json({ note: updated });
  } catch (err) {
    console.error("[PATCH /api/admin/shoebox] error:", err);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const deleted = await deleteShoeBoxNote(id);
    if (!deleted) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/admin/shoebox] error:", err);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
