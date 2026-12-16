import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";
import {
  isAdminAuthenticated,
  isUsingDefaultAdminPassword,
} from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Leader Analytics & Moderation Hub",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const usingDefaultPassword = isUsingDefaultAdminPassword();

  return (
    <div className="rounded-2xl bg-slate-950 p-4 text-slate-50 shadow-xl ring-1 ring-black/10 sm:rounded-3xl sm:p-7">
      <AdminDashboard
        initialAuthenticated={authenticated}
        usingDefaultPassword={usingDefaultPassword}
      />
    </div>
  );
}
