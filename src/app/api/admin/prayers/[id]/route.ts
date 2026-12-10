import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  deletePrayerRequest,
  updatePrayerStatus,
  type PrayerStatus,
} from "@/lib/storage";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = (await request.json()) as { status?: unknown };
  if (body.status !== "visible" && body.status !== "hidden") {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  const updated = await updatePrayerStatus(id, body.status as PrayerStatus);
  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ prayer: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  await deletePrayerRequest(id);
  return NextResponse.json({ ok: true });
}
