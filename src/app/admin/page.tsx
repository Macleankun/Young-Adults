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
    <AdminDashboard
      initialAuthenticated={authenticated}
      usingDefaultPassword={usingDefaultPassword}
    />
  );
}
