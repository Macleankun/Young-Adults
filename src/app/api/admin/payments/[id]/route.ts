import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  deletePaymentSubmission,
  updatePaymentStatus,
  type PaymentStatus,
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
  if (
    body.status !== "pending" &&
    body.status !== "verified" &&
    body.status !== "flagged"
  ) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  const updated = await updatePaymentStatus(id, body.status as PaymentStatus);
  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ payment: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  await deletePaymentSubmission(id);
  return NextResponse.json({ ok: true });
}
