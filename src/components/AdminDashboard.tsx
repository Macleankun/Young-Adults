"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  Eye,
  EyeOff,
  Globe,
  HandHeart,
  Image as ImageIcon,
  Lightbulb,
  Lock,
  LogOut,
  MapPin,
  MessageSquare,
  Monitor,
  PlusCircle,
  Receipt,
  RefreshCw,
  ShieldAlert,
  Smartphone,
  Star,
  Tablet,
  Trash2,
  X,
} from "lucide-react";
import { useUI } from "@/components/ToastProvider";
import { VERCEL_BASELINE } from "@/data/vercelBaseline";
import type {
  AnalyticsDashboardData,
  DynamicContentType,
  PaymentStatus,
  ShoeBoxNote,
  TopicStatus,
} from "@/lib/storage";

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  usingDefaultPassword: boolean;
}

type AdminTab =
  | "analytics"
  | "visitors"
  | "payments"
  | "shoebox"
  | "prayers"
  | "topics"
  | "publish"
  | "ratings";

const PAGE_LABELS: Record<string, string> = {
  "/": "Home",
  "/dinner": "Year-End Dinner",
  "/studies": "Bible Studies Archive",
  "/events": "Events",
  "/prayer": "Prayer Wall",
  "/beliefs": "Our Beliefs",
  "/about": "About Us",
  "/join": "Join WhatsApp",
};

function formatPageLabel(p: string): string {
  if (PAGE_LABELS[p]) return `${PAGE_LABELS[p]} (${p})`;
  if (p.startsWith("/studies/")) {
    return `Study: ${p.replace("/studies/", "")}`;
  }
  if (p.startsWith("/events/")) {
    return `Event: ${p.replace("/events/", "")}`;
  }
  return p;
}

function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  if (mins < 60) return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hrs}h ${remMins}m`;
}

const PAGE_VISITS_SQL = `create table if not exists public.page_visits (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  path text not null,
  duration_seconds integer not null default 0 check (duration_seconds between 0 and 7200),
  device_type text not null default 'Unknown',
  os text not null default 'Unknown OS',
  browser text not null default 'Browser',
  city text not null default 'Unknown',
  country text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_page_visits_created on public.page_visits (created_at desc);
create index if not exists idx_page_visits_path on public.page_visits (path, created_at desc);
alter table public.page_visits enable row level security;`;

export function AdminDashboard({
  initialAuthenticated,
  usingDefaultPassword,
}: AdminDashboardProps) {
  const { showToast } = useUI();
  const [authed, setAuthed] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<AdminTab>("analytics");
  const [daysFilter, setDaysFilter] = useState<number>(0);
  const [includeVercelBaseline, setIncludeVercelBaseline] = useState<boolean>(true);
  const [data, setData] = useState<AnalyticsDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [receiptPreview, setReceiptPreview] = useState<{
    name: string;
    url: string;
  } | null>(null);

  // CMS Publish form state
  const [publishType, setPublishType] = useState<DynamicContentType>("update");
  const [publishing, setPublishing] = useState(false);
  const [pubForm, setPubForm] = useState({
    title: "",
    subtitle: "",
    badge: "Announcement",
    tone: "amber",
    summary: "",
    ctaLabel: "Learn More",
    href: "/events",
    topic: "Faith & Purpose",
    category: "faith",
    ledBy: "",
    date: "",
    isoDate: new Date().toISOString().slice(0, 10),
    time: "2:00 PM",
    location: "Lilongwe Central SDA Church Campsite",
    verses: "",
    iceBreaker: "",
    keyPoints: "",
    googlePhotosLink: "",
  });

  const loadDashboard = useCallback(
    async (days = daysFilter) => {
      setLoading(true);
      try {
        const query = days > 0 ? `?days=${days}` : "";
        const res = await fetch(`/api/admin/dashboard${query}`, {
          cache: "no-store",
        });
        if (res.status === 401) {
          setAuthed(false);
          return;
        }
        if (!res.ok) throw new Error("Failed to load");
        const json = (await res.json()) as AnalyticsDashboardData;
        setData(json);
        const initialDrafts: Record<string, string> = {};
        json.shoeboxNotes.forEach((n) => {
          initialDrafts[n.id] = n.leaderReply || "";
        });
        setReplyDrafts(initialDrafts);
      } catch {
        showToast("Could not load dashboard metrics.", "amber");
      } finally {
        setLoading(false);
      }
    },
    [daysFilter, showToast]
  );

  useEffect(() => {
    if (authed) {
      void loadDashboard(daysFilter);
    }
  }, [authed, daysFilter, loadDashboard]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setAuthError("Incorrect password. Please try again.");
        return;
      }
      setPassword("");
      setAuthed(true);
    } catch {
      setAuthError("Login failed. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthed(false);
    setData(null);
  }

  async function updateNote(
    note: ShoeBoxNote,
    patch: { status?: ShoeBoxNote["status"]; leaderReply?: string | null }
  ) {
    const res = await fetch(`/api/admin/shoebox/${note.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      showToast("Shoe Box note updated!", "success");
      await loadDashboard(daysFilter);
    } else {
      showToast("Failed to update note.", "amber");
    }
  }

  async function deleteNote(id: string) {
    const res = await fetch(`/api/admin/shoebox/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Note deleted.", "success");
      await loadDashboard(daysFilter);
    }
  }

  async function updatePayment(id: string, status: PaymentStatus) {
    const res = await fetch(`/api/admin/payments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(`Payment marked as ${status}.`, "success");
      await loadDashboard(daysFilter);
    }
  }

  async function deletePayment(id: string) {
    const res = await fetch(`/api/admin/payments/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Payment submission deleted.", "success");
      await loadDashboard(daysFilter);
    }
  }

  async function updatePrayer(id: string, status: "visible" | "hidden") {
    const res = await fetch(`/api/admin/prayers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(`Prayer ${status}.`, "success");
      await loadDashboard(daysFilter);
    }
  }

  async function deletePrayer(id: string) {
    const res = await fetch(`/api/admin/prayers/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Prayer request removed.", "success");
      await loadDashboard(daysFilter);
    }
  }

  async function updateTopic(id: string, status: TopicStatus) {
    const res = await fetch(`/api/admin/topics/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(`Topic marked ${status}.`, "success");
      await loadDashboard(daysFilter);
    }
  }

  async function deleteTopic(id: string) {
    const res = await fetch(`/api/admin/topics/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Topic suggestion removed.", "success");
      await loadDashboard(daysFilter);
    }
  }

  async function handlePublish(e: FormEvent) {
    e.preventDefault();
    if (publishing) return;
    setPublishing(true);
    try {
      const payloadData =
        publishType === "update"
          ? {
              title: pubForm.title,
              badge: pubForm.badge,
              tone: pubForm.tone,
              summary: pubForm.summary,
              ctaLabel: pubForm.ctaLabel,
              href: pubForm.href,
              date: pubForm.date,
            }
          : publishType === "study"
          ? {
              title: pubForm.title,
              subheading: pubForm.subtitle,
              topic: pubForm.topic,
              category: pubForm.category,
              ledBy: pubForm.ledBy,
              date: pubForm.date,
              isoDate: pubForm.isoDate,
              time: pubForm.time,
              location: pubForm.location,
              verses: pubForm.verses,
              iceBreaker: pubForm.iceBreaker,
              keyPoints: pubForm.keyPoints,
              googlePhotosLink: pubForm.googlePhotosLink,
            }
          : {
              title: pubForm.title,
              category: pubForm.topic,
              date: pubForm.date,
              startIso: `${pubForm.isoDate}T14:00:00+02:00`,
              time: pubForm.time,
              location: pubForm.location,
              description: pubForm.summary,
              googlePhotosLink: pubForm.googlePhotosLink,
            };

      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType: publishType, data: payloadData }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Could not publish content.", "amber");
        return;
      }

      setPubForm((prev) => ({
        ...prev,
        title: "",
        subtitle: "",
        summary: "",
        verses: "",
        iceBreaker: "",
        keyPoints: "",
        googlePhotosLink: "",
      }));
      showToast("Published live to the website!", "success");
      await loadDashboard(daysFilter);
    } finally {
      setPublishing(false);
    }
  }

  async function deletePublishedContent(id: string) {
    const res = await fetch(`/api/admin/content?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast("Published item removed.", "success");
      await loadDashboard(daysFilter);
    }
  }

  if (!authed) {
    return (
      <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/15 text-amber-400">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white">Leader Hub Login</h1>
            <p className="text-xs text-slate-400">
              Analytics, Dinner Ticket Checklist, Prayers, Shoe Box &amp; Publishing
            </p>
          </div>
        </div>

        {usingDefaultPassword && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Using default dev password (
              <code className="font-mono font-bold text-amber-300">
                changeme-lcc-ya-2026
              </code>
              ). Set <code className="font-mono">ADMIN_PASSWORD</code> in Vercel
              Settings before sharing publicly.
            </span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="adminPassword"
              className="text-xs font-bold text-slate-300"
            >
              Leader Password
            </label>
            <input
              id="adminPassword"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          {authError && (
            <p className="text-xs font-bold text-rose-400">{authError}</p>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-amber-500 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-400 disabled:opacity-60"
          >
            {authLoading ? "Signing in..." : "Sign In to Leader Hub"}
          </button>
        </form>
      </div>
    );
  }

  const maxBreakdown = Math.max(
    1,
    ...(data?.breakdown.map((b) => b.count) || [1])
  );
  const ratingEntries = Object.entries(data?.ratingsSummary || {});
  const payments = data?.payments || [];
  const verifiedTickets = payments
    .filter((p) => p.status === "verified")
    .reduce((acc, p) => acc + p.ticketsCount, 0);
  const pendingTickets = payments
    .filter((p) => p.status === "pending")
    .reduce((acc, p) => acc + p.ticketsCount, 0);

  return (
    <div className="animate-fade-up flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-black text-white sm:text-3xl">
            <BarChart3 className="h-6 w-6 text-amber-400" />
            Leader Hub
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-bold ${
                data?.backendMode === "supabase"
                  ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                  : "border-amber-500/35 bg-amber-500/15 text-amber-300"
              }`}
            >
              <Database className="h-3 w-3" />
              {data?.backendMode === "supabase"
                ? "Supabase Postgres Connected"
                : "Local Fallback Mode (Connect Supabase in Vercel for live cloud storage)"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadDashboard(daysFilter)}
            disabled={loading}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-300 transition hover:bg-rose-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "analytics", label: "Clicks & Usage", icon: BarChart3 },
            {
              id: "visitors",
              label: `Visitors & Time (${
                (data?.visitorAnalytics?.totalPageViews || 0) +
                (includeVercelBaseline && daysFilter !== 1
                  ? VERCEL_BASELINE.totalPageviews
                  : 0)
              })`,
              icon: Globe,
            },
            {
              id: "payments",
              label: `Dinner Payments (${payments.length})`,
              icon: Receipt,
            },
            {
              id: "shoebox",
              label: `Shoe Box (${data?.shoeboxNotes.length || 0})`,
              icon: MessageSquare,
            },
            {
              id: "prayers",
              label: `Prayers (${data?.prayers.length || 0})`,
              icon: HandHeart,
            },
            {
              id: "topics",
              label: `Topics (${data?.topics.length || 0})`,
              icon: Lightbulb,
            },
            {
              id: "publish",
              label: "Publish Content",
              icon: PlusCircle,
            },
            {
              id: "ratings",
              label: `Ratings (${ratingEntries.length})`,
              icon: Star,
            },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as AdminTab)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold transition ${
                  active
                    ? "bg-amber-500 text-slate-950"
                    : "border border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {(tab === "analytics" || tab === "visitors") && (
          <div className="flex items-center gap-1.5">
            {[
              { days: 0, label: "All Time" },
              { days: 30, label: "30 Days" },
              { days: 7, label: "7 Days" },
              { days: 1, label: "24 Hours" },
            ].map((opt) => (
              <button
                key={opt.days}
                type="button"
                onClick={() => setDaysFilter(opt.days)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                  daysFilter === opt.days
                    ? "bg-slate-800 text-amber-400"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* TAB 1: ANALYTICS */}
      {tab === "analytics" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Tracked Link &amp; Service Uses
              </div>
              <div className="mt-1.5 text-3xl font-black text-white">
                {data?.totalClicks ?? 0}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {daysFilter > 0 ? `In last ${daysFilter} day(s)` : "All recorded time"}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Last 7 Days
              </div>
              <div className="mt-1.5 text-3xl font-black text-white">
                {data?.clicksLast7Days ?? 0}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Clicks, shares, RSVPs &amp; submissions
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Today
              </div>
              <div className="mt-1.5 text-3xl font-black text-white">
                {data?.clicksToday ?? 0}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Since midnight local server time
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                Usage by Service / Button
              </h2>
              <div className="mt-4 space-y-3">
                {(data?.breakdown || []).map((item) => {
                  const pct =
                    item.count > 0
                      ? Math.max(6, Math.round((item.count / maxBreakdown) * 100))
                      : 0;
                  return (
                    <div key={item.eventName} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-200">
                          {item.title}
                        </span>
                        <span className="font-black text-amber-400">
                          {item.count}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-950">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                Recent Click &amp; Action Log
              </h2>
              <div className="mt-4 max-h-[30rem] space-y-2 overflow-y-auto pr-1">
                {!data || data.recentEvents.length === 0 ? (
                  <p className="text-xs italic text-slate-500">
                    No clicks recorded yet. Try clicking links on the site and
                    refresh!
                  </p>
                ) : (
                  data.recentEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-bold text-slate-200">
                          {ev.label || ev.eventName}
                        </div>
                        <div className="truncate text-[11px] text-slate-500">
                          {ev.path || "/"}
                          {ev.targetId ? ` · ${ev.targetId}` : ""}
                        </div>
                      </div>
                      <span className="shrink-0 text-[11px] text-slate-500">
                        {new Date(ev.createdAt).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: VISITORS, DEVICES, CITIES & TIME ON TAB */}
      {tab === "visitors" && (() => {
        const live = data?.visitorAnalytics;
        const mergeBaseline = includeVercelBaseline && daysFilter !== 1;

        const totalPageViews =
          (live?.totalPageViews ?? 0) +
          (mergeBaseline ? VERCEL_BASELINE.totalPageviews : 0);
        const uniqueSessions =
          (live?.uniqueSessions ?? 0) +
          (mergeBaseline ? VERCEL_BASELINE.totalVisitors : 0);

        // Merge device category counts
        const mergedDeviceCounts: Record<string, number> = {};
        for (const d of live?.byDeviceType || []) {
          mergedDeviceCounts[d.label] = (mergedDeviceCounts[d.label] || 0) + d.count;
        }
        if (mergeBaseline) {
          for (const b of VERCEL_BASELINE.byDeviceType) {
            mergedDeviceCounts[b.label] =
              (mergedDeviceCounts[b.label] || 0) + b.pageviews;
          }
        }

        // Merge OS / Browser detail counts
        const mergedDetailMap = new Map<string, number>();
        for (const d of live?.byDeviceDetail || []) {
          mergedDetailMap.set(d.label, (mergedDetailMap.get(d.label) || 0) + d.count);
        }
        if (mergeBaseline) {
          for (const b of VERCEL_BASELINE.byDeviceDetail) {
            mergedDetailMap.set(b.label, (mergedDetailMap.get(b.label) || 0) + b.count);
          }
        }
        const mergedDeviceDetail = Array.from(mergedDetailMap.entries())
          .map(([label, count]) => ({ label, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 12);

        // Merge Cities / Countries
        const mergedCities = [
          ...(live?.byCity || []),
          ...(mergeBaseline
            ? VERCEL_BASELINE.byCountry.map((c) => ({
                city: c.city,
                country: c.country,
                count: c.pageviews,
              }))
            : []),
        ].sort((a, b) => b.count - a.count);

        // Merge Page Views for "/"
        const mergedPageMap = new Map<
          string,
          { path: string; views: number; avgSeconds: number; totalSeconds: number; hasDuration: boolean }
        >();
        for (const row of live?.byPage || []) {
          mergedPageMap.set(row.path, { ...row, hasDuration: true });
        }
        if (mergeBaseline) {
          const existingHome = mergedPageMap.get("/");
          if (existingHome) {
            existingHome.views += VERCEL_BASELINE.totalPageviews;
          } else {
            mergedPageMap.set("/", {
              path: "/",
              views: VERCEL_BASELINE.totalPageviews,
              avgSeconds: 0,
              totalSeconds: 0,
              hasDuration: false,
            });
          }
        }
        const mergedPages = Array.from(mergedPageMap.values()).sort(
          (a, b) => b.views - a.views
        );

        return (
        <div className="space-y-6">
          {/* Historical Vercel Baseline Toggle Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-xs">
            <div className="text-blue-100">
              <strong className="font-extrabold text-blue-300">
                Vercel Historical Analytics Synced:
              </strong>{" "}
              {VERCEL_BASELINE.totalVisitors} visitors ·{" "}
              {VERCEL_BASELINE.totalPageviews} pageviews ({VERCEL_BASELINE.periodLabel})
              {daysFilter === 1
                ? " · Hidden in 24h view."
                : "."}
            </div>
            {daysFilter !== 1 && (
              <button
                type="button"
                onClick={() => setIncludeVercelBaseline((v) => !v)}
                className={`rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                  includeVercelBaseline
                    ? "bg-blue-500 text-slate-950"
                    : "border border-slate-700 bg-slate-900 text-slate-300"
                }`}
              >
                {includeVercelBaseline
                  ? "Showing Combined (Vercel + Live)"
                  : "Live Tracker Only — Click to Include Vercel"}
              </button>
            )}
          </div>

          {live?.tableMissing && (
            <div className="space-y-2.5 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-sm font-black text-amber-300">
                  One Quick SQL Step Needed in Supabase
                </strong>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(PAGE_VISITS_SQL);
                    showToast("page_visits SQL copied! Paste into Supabase SQL Editor.", "amber");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-black text-slate-950 hover:bg-amber-400"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy SQL
                </button>
              </div>
              <p className="text-amber-200/90">
                Run the new <code className="font-mono">page_visits</code> table snippet in
                Supabase → <strong>SQL Editor → New Query</strong> so live device, city, and
                time-on-tab visits start recording immediately.
              </p>
            </div>
          )}

          {/* Visitor KPI Cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Page / Tab Views
              </div>
              <div className="mt-1.5 text-3xl font-black text-white">
                {totalPageViews}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {mergeBaseline
                  ? `${VERCEL_BASELINE.totalPageviews} Vercel + ${live?.totalPageViews ?? 0} live`
                  : "Live tracker views"}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Unique Visitors / Sessions
              </div>
              <div className="mt-1.5 text-3xl font-black text-white">
                {uniqueSessions}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {mergeBaseline
                  ? `${VERCEL_BASELINE.totalVisitors} Vercel + ${live?.uniqueSessions ?? 0} live`
                  : "Live browser sessions"}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Avg Time per Tab
              </div>
              <div className="mt-1.5 text-3xl font-black text-white">
                {live?.totalPageViews
                  ? formatDuration(live.avgDurationSeconds)
                  : "—"}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Active visible time (live tracker)
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-blue-400">
                Top Location
              </div>
              <div className="mt-1.5 truncate text-xl font-black text-white">
                {mergedCities[0] ? mergedCities[0].city.replace(" (Vercel Historical)", "") : "—"}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {mergedCities[0]
                  ? `${mergedCities[0].count} views${
                      mergedCities[0].country ? ` · ${mergedCities[0].country}` : ""
                    }`
                  : "No location data yet"}
              </div>
            </div>
          </div>

          {/* Time Spent by Tab / Page */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-white">
              <Clock className="h-4 w-4 text-amber-400" />
              Time Spent by Page / Tab
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Measures active visible time (pauses automatically when someone locks their phone or switches tabs).
            </p>

            {mergedPages.length === 0 ? (
              <p className="mt-4 text-xs italic text-slate-500">
                No page visit durations recorded yet. Visit a few tabs on the site and hit Refresh!
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-2 pr-4">Tab / Page</th>
                      <th className="py-2 pr-4 text-right">Views</th>
                      <th className="py-2 pr-4 text-right">Avg Time</th>
                      <th className="py-2 text-right">Total Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {mergedPages.map((row) => (
                      <tr key={row.path}>
                        <td className="py-2.5 pr-4 font-bold text-slate-200">
                          {formatPageLabel(row.path)}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-semibold text-slate-300">
                          {row.views}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-black text-amber-400">
                          {row.hasDuration ? formatDuration(row.avgSeconds) : "—"}
                        </td>
                        <td className="py-2.5 text-right text-slate-400">
                          {row.hasDuration ? formatDuration(row.totalSeconds) : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Devices & Cities Side by Side */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-white">
                <Smartphone className="h-4 w-4 text-emerald-400" />
                Devices &amp; Browsers
              </h2>

              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {(
                  [
                    { key: "iOS", color: "text-sky-400", Icon: Smartphone },
                    { key: "Android", color: "text-emerald-400", Icon: Smartphone },
                    { key: "Desktop", color: "text-amber-400", Icon: Monitor },
                    { key: "Tablet", color: "text-purple-400", Icon: Tablet },
                  ] as const
                ).map(({ key: dtype, color, Icon: DevIcon }) => {
                  const count = mergedDeviceCounts[dtype] || 0;
                  const total = Math.max(1, totalPageViews);
                  const pct = totalPageViews ? Math.round((count / total) * 100) : 0;
                  return (
                    <div
                      key={dtype}
                      className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-center"
                    >
                      <DevIcon className={`mx-auto h-4 w-4 ${color}`} />
                      <div className="mt-1 text-lg font-black text-white">
                        {pct}%
                      </div>
                      <div className="text-[11px] font-bold text-slate-400">
                        {dtype} ({count})
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 space-y-2">
                {mergedDeviceDetail.map((item) => {
                  const maxD = Math.max(
                    1,
                    ...mergedDeviceDetail.map((x) => x.count)
                  );
                  return (
                    <div key={item.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-200">
                          {item.label}
                        </span>
                        <span className="font-black text-emerald-400">
                          {item.count}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-950">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{
                            width: `${Math.max(8, Math.round((item.count / maxD) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-white">
                <MapPin className="h-4 w-4 text-blue-400" />
                Cities &amp; Countries Accessing the Site
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Live visits show exact city via Vercel edge headers; Dec 9–10 Vercel baseline shows country-level totals.
              </p>

              {mergedCities.length === 0 ? (
                <p className="mt-4 text-xs italic text-slate-500">
                  No city visits recorded yet.
                </p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {mergedCities.map((c) => {
                    const maxC = Math.max(1, ...mergedCities.map((x) => x.count));
                    return (
                      <div key={`${c.city}-${c.country}`} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-200">
                            {c.city}
                            {c.country ? (
                              <span className="ml-1.5 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-400">
                                {c.country}
                              </span>
                            ) : null}
                          </span>
                          <span className="font-black text-blue-400">
                            {c.count}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-950">
                          <div
                            className="h-full rounded-full bg-blue-500"
                            style={{
                              width: `${Math.max(8, Math.round((c.count / maxC) * 100))}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Recent Individual Visits */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
              Recent Live Page Visits Log
            </h2>
            {!live?.recentVisits?.length ? (
              <p className="mt-3 text-xs italic text-slate-500">
                No live page visits recorded yet since the tracker upgrade.
              </p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-2 pr-3">Page / Tab</th>
                      <th className="py-2 pr-3">Time Stayed</th>
                      <th className="py-2 pr-3">Device</th>
                      <th className="py-2 pr-3">City</th>
                      <th className="py-2 text-right">When</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {live.recentVisits.map((v) => (
                      <tr key={v.id}>
                        <td className="py-2.5 pr-3 font-bold text-slate-200">
                          {formatPageLabel(v.path)}
                        </td>
                        <td className="py-2.5 pr-3 font-black text-amber-400">
                          {formatDuration(v.durationSeconds)}
                        </td>
                        <td className="py-2.5 pr-3 text-slate-300">
                          <span className="font-semibold text-white">
                            {v.deviceType}
                          </span>{" "}
                          · {v.os} ({v.browser})
                        </td>
                        <td className="py-2.5 pr-3 text-slate-300">
                          {v.city}
                          {v.country ? `, ${v.country}` : ""}
                        </td>
                        <td className="whitespace-nowrap py-2.5 text-right text-slate-500">
                          {new Date(v.createdAt).toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
        );
      })()}

      {/* TAB 2: DINNER PAYMENTS & TICKET CHECKLIST */}
      {tab === "payments" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-emerald-500/30 bg-slate-900 p-4">
              <div className="text-xs font-bold uppercase text-emerald-400">
                Verified Tickets
              </div>
              <div className="mt-1 text-3xl font-black text-white">
                {verifiedTickets}
              </div>
              <div className="text-xs text-slate-400">
                K{(verifiedTickets * 40000).toLocaleString()} confirmed
              </div>
            </div>
            <div className="rounded-2xl border border-amber-500/30 bg-slate-900 p-4">
              <div className="text-xs font-bold uppercase text-amber-400">
                Pending Verification
              </div>
              <div className="mt-1 text-3xl font-black text-white">
                {pendingTickets}
              </div>
              <div className="text-xs text-slate-400">
                Awaiting treasurer check
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <div className="text-xs font-bold uppercase text-slate-400">
                Total Submissions
              </div>
              <div className="mt-1 text-3xl font-black text-white">
                {payments.length}
              </div>
              <div className="text-xs text-slate-400">
                Across bank, Airtel Money &amp; cash
              </div>
            </div>
          </div>

          {payments.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
              No Dinner payment proofs have been submitted yet.
            </div>
          ) : (
            <div className="space-y-3">
              {payments.map((p) => (
                <article
                  key={p.id}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-black text-white">
                          {p.fullName}
                        </h3>
                        <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-extrabold text-amber-300">
                          {p.ticketsCount} Ticket{p.ticketsCount === 1 ? "" : "s"}{" "}
                          (K{(p.ticketsCount * 40000).toLocaleString()})
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold uppercase ${
                            p.status === "verified"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : p.status === "flagged"
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-slate-800 text-amber-300"
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        Phone: <strong className="text-slate-200">{p.phone}</strong> ·
                        Method:{" "}
                        <strong className="uppercase text-slate-200">
                          {p.paymentMethod.replace("_", " ")}
                        </strong>{" "}
                        · Ref:{" "}
                        <code className="font-mono text-amber-200">
                          {p.referenceCode}
                        </code>
                      </p>
                      {p.notes && (
                        <p className="mt-1 text-xs text-slate-300">
                          Notes: {p.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {p.receiptDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setReceiptPreview({
                              name: p.fullName,
                              url: p.receiptDataUrl!,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-500/35 bg-blue-500/15 px-2.5 py-1.5 text-xs font-bold text-blue-300 hover:bg-blue-500/25"
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                          View Receipt
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void updatePayment(p.id, "verified")}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-500"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => void updatePayment(p.id, "flagged")}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Flag
                      </button>
                      <button
                        type="button"
                        onClick={() => void deletePayment(p.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SHOE BOX */}
      {tab === "shoebox" && (
        <div className="space-y-4">
          {!data || data.shoeboxNotes.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
              No anonymous Shoe Box questions have been submitted yet.
            </div>
          ) : (
            data.shoeboxNotes.map((note) => (
              <article
                key={note.id}
                className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-md bg-purple-500/15 px-2 py-0.5 font-extrabold uppercase text-purple-300">
                      {note.targetType}: {note.targetId}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 font-bold uppercase ${
                        note.status === "hidden"
                          ? "bg-slate-800 text-slate-400"
                          : note.status === "answered"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {note.status}
                    </span>
                    <span className="text-slate-500">
                      {new Date(note.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        void updateNote(note, {
                          status: note.status === "hidden" ? "visible" : "hidden",
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700"
                    >
                      {note.status === "hidden" ? (
                        <>
                          <Eye className="h-3.5 w-3.5" /> Show
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" /> Hide
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteNote(note.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>

                <p className="text-sm font-medium text-white">
                  &ldquo;{note.body}&rdquo;
                </p>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={replyDrafts[note.id] ?? ""}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({
                        ...prev,
                        [note.id]: e.target.value,
                      }))
                    }
                    placeholder="Write an optional leader reply (shown publicly under this question)..."
                    className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      void updateNote(note, {
                        leaderReply: (replyDrafts[note.id] || "").trim() || null,
                        status: (replyDrafts[note.id] || "").trim()
                          ? "answered"
                          : "visible",
                      })
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-500"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Save Reply
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {/* TAB 4: PRAYER REQUESTS (PUBLIC + PRIVATE FOR LEADERS) */}
      {tab === "prayers" && (
        <div className="space-y-4">
          {!data || data.prayers.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
              No prayer requests submitted yet.
            </div>
          ) : (
            data.prayers.map((pr) => (
              <article
                key={pr.id}
                className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-extrabold text-white">
                      {pr.authorName || "Anonymous"}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                        pr.isPublic
                          ? "bg-purple-500/20 text-purple-300"
                          : "bg-emerald-500/20 text-emerald-300"
                      }`}
                    >
                      {pr.isPublic ? "Public Wall" : "Private · Leaders Only"}
                    </span>
                    {pr.isPublic && (
                      <span className="text-slate-400">
                        {pr.prayedCount} prayed
                      </span>
                    )}
                    <span className="text-slate-500">
                      {new Date(pr.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {pr.isPublic && (
                      <button
                        type="button"
                        onClick={() =>
                          void updatePrayer(
                            pr.id,
                            pr.status === "hidden" ? "visible" : "hidden"
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700"
                      >
                        {pr.status === "hidden" ? "Show" : "Hide"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void deletePrayer(pr.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-slate-200">
                  {pr.requestText}
                </p>
              </article>
            ))
          )}
        </div>
      )}

      {/* TAB 5: BIBLE STUDY TOPIC SUGGESTIONS */}
      {tab === "topics" && (
        <div className="space-y-3">
          {!data || data.topics.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
              No Bible study topic suggestions yet.
            </div>
          ) : (
            data.topics.map((t) => (
              <article
                key={t.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-extrabold text-white">
                      {t.topic}
                    </h3>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                        t.status === "planned"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : t.status === "archived"
                          ? "bg-slate-800 text-slate-400"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  {t.details && (
                    <p className="text-xs text-slate-300">{t.details}</p>
                  )}
                  <p className="text-[11px] text-slate-500">
                    Suggested by {t.suggestedBy || "Anonymous"} ·{" "}
                    {new Date(t.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void updateTopic(t.id, "planned")}
                    className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-500"
                  >
                    Mark Planned
                  </button>
                  <button
                    type="button"
                    onClick={() => void updateTopic(t.id, "archived")}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-700"
                  >
                    Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteTopic(t.id)}
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {/* TAB 6: NO-CODE CONTENT PUBLISHER (CMS) */}
      {tab === "publish" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <form
            onSubmit={handlePublish}
            className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-black text-white">
                Publish New Content Live
              </h2>
              <div className="flex gap-1.5">
                {(["update", "study", "event"] as const).map((ct) => (
                  <button
                    key={ct}
                    type="button"
                    onClick={() => setPublishType(ct)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-extrabold capitalize ${
                      publishType === ct
                        ? "bg-amber-500 text-slate-950"
                        : "border border-slate-800 bg-slate-950 text-slate-400"
                    }`}
                  >
                    {ct === "update"
                      ? "Home Update"
                      : ct === "study"
                      ? "Bible Study"
                      : "Event"}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={pubForm.title}
                onChange={(e) =>
                  setPubForm({ ...pubForm, title: e.target.value })
                }
                placeholder={
                  publishType === "update"
                    ? "Announcement Title"
                    : publishType === "study"
                    ? "Bible Study Title"
                    : "Event Title"
                }
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <input
                type="text"
                value={pubForm.date}
                onChange={(e) =>
                  setPubForm({ ...pubForm, date: e.target.value })
                }
                placeholder="Display Date (e.g. Jan 16, 2027)"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            {publishType === "update" && (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={pubForm.badge}
                    onChange={(e) =>
                      setPubForm({ ...pubForm, badge: e.target.value })
                    }
                    placeholder="Badge (e.g. New Study)"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={pubForm.ctaLabel}
                    onChange={(e) =>
                      setPubForm({ ...pubForm, ctaLabel: e.target.value })
                    }
                    placeholder="Button Text"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={pubForm.href}
                    onChange={(e) =>
                      setPubForm({ ...pubForm, href: e.target.value })
                    }
                    placeholder="Link Path (e.g. /studies)"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={pubForm.summary}
                  onChange={(e) =>
                    setPubForm({ ...pubForm, summary: e.target.value })
                  }
                  placeholder="Write the announcement summary..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </>
            )}

            {publishType === "study" && (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={pubForm.subtitle}
                    onChange={(e) =>
                      setPubForm({ ...pubForm, subtitle: e.target.value })
                    }
                    placeholder="Subheading"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={pubForm.ledBy}
                    onChange={(e) =>
                      setPubForm({ ...pubForm, ledBy: e.target.value })
                    }
                    placeholder="Led By (Speaker Name)"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={pubForm.topic}
                    onChange={(e) =>
                      setPubForm({ ...pubForm, topic: e.target.value })
                    }
                    placeholder="Topic Badge"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                  <select
                    value={pubForm.category}
                    onChange={(e) =>
                      setPubForm({ ...pubForm, category: e.target.value })
                    }
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  >
                    <option value="faith">Faith &amp; Culture</option>
                    <option value="relationships">Relationships</option>
                    <option value="wellness">Mental &amp; Health</option>
                  </select>
                  <input
                    type="text"
                    value={pubForm.verses}
                    onChange={(e) =>
                      setPubForm({ ...pubForm, verses: e.target.value })
                    }
                    placeholder="Verses (e.g. Romans 8:28, Psalm 23)"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={pubForm.iceBreaker}
                  onChange={(e) =>
                    setPubForm({ ...pubForm, iceBreaker: e.target.value })
                  }
                  placeholder="Ice Breaker Question"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                />
                <textarea
                  rows={3}
                  value={pubForm.keyPoints}
                  onChange={(e) =>
                    setPubForm({ ...pubForm, keyPoints: e.target.value })
                  }
                  placeholder="Key Points Discussed (one point per line)"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                />
                <input
                  type="url"
                  value={pubForm.googlePhotosLink}
                  onChange={(e) =>
                    setPubForm({ ...pubForm, googlePhotosLink: e.target.value })
                  }
                  placeholder="Optional Google Photos Album URL"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                />
              </>
            )}

            {publishType === "event" && (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="date"
                    value={pubForm.isoDate}
                    onChange={(e) =>
                      setPubForm({ ...pubForm, isoDate: e.target.value })
                    }
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={pubForm.time}
                    onChange={(e) =>
                      setPubForm({ ...pubForm, time: e.target.value })
                    }
                    placeholder="Time (e.g. 2:00 PM)"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={pubForm.location}
                    onChange={(e) =>
                      setPubForm({ ...pubForm, location: e.target.value })
                    }
                    placeholder="Venue / Location"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={pubForm.summary}
                  onChange={(e) =>
                    setPubForm({ ...pubForm, summary: e.target.value })
                  }
                  placeholder="Event description..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                />
                <input
                  type="url"
                  value={pubForm.googlePhotosLink}
                  onChange={(e) =>
                    setPubForm({ ...pubForm, googlePhotosLink: e.target.value })
                  }
                  placeholder="Optional Google Photos Album URL"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                />
              </>
            )}

            <button
              type="submit"
              disabled={publishing}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-400 disabled:opacity-60"
            >
              <PlusCircle className="h-4 w-4" />
              <span>{publishing ? "Publishing..." : "Publish Live Now"}</span>
            </button>
          </form>

          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
              Published via Admin ({data?.dynamicContent.length || 0})
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Items published here appear immediately on the live site alongside
              your base ministry content.
            </p>
            <div className="mt-4 space-y-2.5">
              {!data || data.dynamicContent.length === 0 ? (
                <p className="text-xs italic text-slate-500">
                  No items published via Admin yet.
                </p>
              ) : (
                data.dynamicContent.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-300">
                        {item.contentType}
                      </span>
                      <div className="mt-1 truncate font-bold text-white">
                        {item.payload.title}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deletePublishedContent(item.id)}
                      className="shrink-0 rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {/* TAB 7: RATINGS SUMMARY */}
      {tab === "ratings" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          {ratingEntries.length === 0 ? (
            <p className="text-sm text-slate-400">
              No community star ratings have been submitted yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ratingEntries.map(([key, summary]) => (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-4 py-3"
                >
                  <div>
                    <div className="text-xs font-bold uppercase text-slate-400">
                      {key.split(":")[0]}
                    </div>
                    <div className="text-sm font-extrabold text-white">
                      {key.split(":")[1]}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="inline-flex items-center gap-1 text-sm font-black text-amber-400">
                      <Star className="h-4 w-4 fill-amber-400" />
                      {summary.average.toFixed(1)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {summary.count} {summary.count === 1 ? "vote" : "votes"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Receipt Image Preview Modal */}
      {receiptPreview &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/92 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) setReceiptPreview(null);
            }}
          >
            <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                <h3 className="text-sm font-black text-white">
                  Payment Receipt — {receiptPreview.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setReceiptPreview(null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="overflow-auto bg-black p-3">
                <img
                  src={receiptPreview.url}
                  alt={`Receipt for ${receiptPreview.name}`}
                  className="mx-auto max-h-[75dvh] w-auto rounded-lg object-contain"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
