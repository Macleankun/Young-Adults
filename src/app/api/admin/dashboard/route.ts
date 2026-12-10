import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getAdminDashboardData } from "@/lib/storage";

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const daysParam = searchParams.get("days");
    const days = daysParam ? Number(daysParam) : null;
    const validDays = days && Number.isFinite(days) && days > 0 ? days : null;

    const data = await getAdminDashboardData(validDays);
    return NextResponse.json(data);
  } catch (err) {
    console.error("[GET /api/admin/dashboard] error:", err);
    return NextResponse.json(
      { error: "Failed to load dashboard data" },
      { status: 500 }
    );
  }
}
