import { NextResponse } from "next/server";
import {
  createPaymentSubmission,
  recordAnalyticsEvent,
  type PaymentMethod,
} from "@/lib/storage";

const VALID_METHODS: PaymentMethod[] = ["bank", "airtel_money", "cash"];

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      fullName?: unknown;
      phone?: unknown;
      ticketsCount?: unknown;
      paymentMethod?: unknown;
      referenceCode?: unknown;
      receiptDataUrl?: unknown;
      notes?: unknown;
    };

    if (typeof body.fullName !== "string" || body.fullName.trim().length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (typeof body.phone !== "string" || body.phone.trim().length < 5) {
      return NextResponse.json(
        { error: "Please enter a valid phone / WhatsApp number." },
        { status: 400 }
      );
    }
    if (
      typeof body.paymentMethod !== "string" ||
      !VALID_METHODS.includes(body.paymentMethod as PaymentMethod)
    ) {
      return NextResponse.json(
        { error: "Please choose a valid payment method." },
        { status: 400 }
      );
    }
    if (
      typeof body.referenceCode !== "string" ||
      body.referenceCode.trim().length < 2
    ) {
      return NextResponse.json(
        { error: "Please enter your transaction reference or receipt ID." },
        { status: 400 }
      );
    }

    const submission = await createPaymentSubmission({
      fullName: body.fullName,
      phone: body.phone,
      ticketsCount: Number(body.ticketsCount) || 1,
      paymentMethod: body.paymentMethod as PaymentMethod,
      referenceCode: body.referenceCode,
      receiptDataUrl:
        typeof body.receiptDataUrl === "string" ? body.receiptDataUrl : null,
      notes: typeof body.notes === "string" ? body.notes : null,
    });

    await recordAnalyticsEvent({
      eventName: "payment_proof_submitted",
      label: `Dinner Payment Proof (${submission.ticketsCount} ticket${
        submission.ticketsCount === 1 ? "" : "s"
      } · ${submission.paymentMethod})`,
      targetId: submission.id,
      path: "/dinner",
    });

    return NextResponse.json({ submission }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/payments] error:", err);
    return NextResponse.json(
      { error: "Could not submit payment proof right now." },
      { status: 500 }
    );
  }
}
