import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { EVENTS, type MinistryEvent } from "@/data/events";
import { STUDIES, type BibleStudy } from "@/data/studies";
import { HOME_UPDATES, type MinistryUpdate } from "@/data/team";
import { EVENT_CATALOG, type TrackEventName } from "./track";

export type TargetType = "study" | "event";
export type ShoeBoxStatus = "visible" | "hidden" | "answered";
export type PrayerStatus = "visible" | "hidden";
export type TopicStatus = "new" | "planned" | "archived";
export type PaymentMethod = "bank" | "airtel_money" | "cash";
export type PaymentStatus = "pending" | "verified" | "flagged";
export type DynamicContentType = "update" | "study" | "event";

export interface ShoeBoxNote {
  id: string;
  targetType: TargetType;
  targetId: string;
  body: string;
  status: ShoeBoxStatus;
  leaderReply?: string | null;
  createdAt: string;
}

export interface RatingRecord {
  targetType: TargetType;
  targetId: string;
  voterHash: string;
  stars: number;
  updatedAt: string;
}

export interface RatingSummary {
  average: number;
  count: number;
}

export interface AnalyticsEventRecord {
  id: string;
  eventName: string;
  label: string | null;
  targetId: string | null;
  path: string | null;
  createdAt: string;
}

export interface PrayerRequest {
  id: string;
  authorName: string | null;
  requestText: string;
  isPublic: boolean;
  prayedCount: number;
  status: PrayerStatus;
  createdAt: string;
}

export interface TopicSuggestion {
  id: string;
  topic: string;
  details: string | null;
  suggestedBy: string | null;
  status: TopicStatus;
  createdAt: string;
}

export interface PaymentSubmission {
  id: string;
  fullName: string;
  phone: string;
  ticketsCount: number;
  paymentMethod: PaymentMethod;
  referenceCode: string;
  receiptDataUrl: string | null;
  notes: string | null;
  status: PaymentStatus;
  createdAt: string;
}

export interface DynamicContentRecord {
  id: string;
  contentType: DynamicContentType;
  slug: string;
  payload: MinistryUpdate | BibleStudy | MinistryEvent;
  createdAt: string;
}

export interface AnalyticsBreakdownItem {
  eventName: string;
  title: string;
  category: string;
  count: number;
}

export interface PageVisitRecord {
  id: string;
  sessionId: string;
  path: string;
  durationSeconds: number;
  deviceType: string;
  os: string;
  browser: string;
  city: string;
  country: string;
  createdAt: string;
}

export interface VisitorAnalyticsSummary {
  tableMissing: boolean;
  totalPageViews: number;
  uniqueSessions: number;
  avgDurationSeconds: number;
  byPage: {
    path: string;
    views: number;
    avgSeconds: number;
    totalSeconds: number;
  }[];
  byDeviceType: { label: string; count: number }[];
  byDeviceDetail: { label: string; count: number }[];
  byCity: { city: string; country: string; count: number }[];
  recentVisits: PageVisitRecord[];
}

export interface AnalyticsDashboardData {
  backendMode: "supabase" | "local";
  totalClicks: number;
  clicksLast7Days: number;
  clicksToday: number;
  breakdown: AnalyticsBreakdownItem[];
  topTargets: { key: string; label: string; count: number }[];
  recentEvents: AnalyticsEventRecord[];
  shoeboxNotes: ShoeBoxNote[];
  ratingsSummary: Record<string, RatingSummary>;
  prayers: PrayerRequest[];
  topics: TopicSuggestion[];
  payments: PaymentSubmission[];
  dynamicContent: DynamicContentRecord[];
  visitorAnalytics: VisitorAnalyticsSummary;
}

interface LocalStoreShape {
  shoeboxNotes: ShoeBoxNote[];
  ratings: RatingRecord[];
  analyticsEvents: AnalyticsEventRecord[];
  prayers: PrayerRequest[];
  topics: TopicSuggestion[];
  payments: PaymentSubmission[];
  dynamicContent: DynamicContentRecord[];
  pageVisits: PageVisitRecord[];
}

const LOCAL_STORE_DIR = path.join(process.cwd(), ".local-data");
const LOCAL_STORE_FILE = path.join(LOCAL_STORE_DIR, "store.json");

let memoryStore: LocalStoreShape | null = null;

function getSupabaseClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getStorageMode(): "supabase" | "local" {
  return getSupabaseClient() ? "supabase" : "local";
}

function readLocalStore(): LocalStoreShape {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(LOCAL_STORE_FILE)) {
      const parsed = JSON.parse(
        fs.readFileSync(LOCAL_STORE_FILE, "utf8")
      ) as Partial<LocalStoreShape>;
      memoryStore = {
        shoeboxNotes: Array.isArray(parsed.shoeboxNotes) ? parsed.shoeboxNotes : [],
        ratings: Array.isArray(parsed.ratings) ? parsed.ratings : [],
        analyticsEvents: Array.isArray(parsed.analyticsEvents)
          ? parsed.analyticsEvents
          : [],
        prayers: Array.isArray(parsed.prayers) ? parsed.prayers : [],
        topics: Array.isArray(parsed.topics) ? parsed.topics : [],
        payments: Array.isArray(parsed.payments) ? parsed.payments : [],
        dynamicContent: Array.isArray(parsed.dynamicContent)
          ? parsed.dynamicContent
          : [],
        pageVisits: Array.isArray(parsed.pageVisits) ? parsed.pageVisits : [],
      };
      return memoryStore;
    }
  } catch {
    // Fall through to fresh store
  }
  memoryStore = {
    shoeboxNotes: [],
    ratings: [],
    analyticsEvents: [],
    prayers: [],
    topics: [],
    payments: [],
    dynamicContent: [],
    pageVisits: [],
  };
  return memoryStore;
}

function writeLocalStore(store: LocalStoreShape): void {
  memoryStore = store;
  try {
    if (!fs.existsSync(LOCAL_STORE_DIR)) {
      fs.mkdirSync(LOCAL_STORE_DIR, { recursive: true });
    }
    fs.writeFileSync(LOCAL_STORE_FILE, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // Read-only filesystem fallback (stays in memory)
  }
}

export function hashVoterToken(rawToken: string): string {
  const salt = process.env.ADMIN_PASSWORD || "ya-ministry-voter-salt";
  return crypto
    .createHash("sha256")
    .update(`${salt}:${rawToken}`)
    .digest("hex")
    .slice(0, 32);
}

// ============================================================================
// SHOE BOX (ANONYMOUS Q&A)
// ============================================================================

export async function listShoeBoxNotes(
  targetType: TargetType,
  targetId: string,
  includeHidden = false
): Promise<ShoeBoxNote[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    let query = supabase
      .from("shoebox_notes")
      .select("id, target_type, target_id, body, status, leader_reply, created_at")
      .eq("target_type", targetType)
      .eq("target_id", targetId)
      .order("created_at", { ascending: false })
      .limit(100);

    if (!includeHidden) {
      query = query.in("status", ["visible", "answered"]);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data || []).map((row) => ({
      id: row.id,
      targetType: row.target_type as TargetType,
      targetId: row.target_id,
      body: row.body,
      status: row.status as ShoeBoxStatus,
      leaderReply: row.leader_reply,
      createdAt: row.created_at,
    }));
  }

  const store = readLocalStore();
  return store.shoeboxNotes
    .filter(
      (n) =>
        n.targetType === targetType &&
        n.targetId === targetId &&
        (includeHidden || n.status !== "hidden")
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createShoeBoxNote(
  targetType: TargetType,
  targetId: string,
  body: string
): Promise<ShoeBoxNote> {
  const trimmed = body.trim().slice(0, 500);
  const supabase = getSupabaseClient();

  if (supabase) {
    const { data, error } = await supabase
      .from("shoebox_notes")
      .insert({
        target_type: targetType,
        target_id: targetId,
        body: trimmed,
        status: "visible",
      })
      .select("id, target_type, target_id, body, status, leader_reply, created_at")
      .single();

    if (error) throw error;
    return {
      id: data.id,
      targetType: data.target_type as TargetType,
      targetId: data.target_id,
      body: data.body,
      status: data.status as ShoeBoxStatus,
      leaderReply: data.leader_reply,
      createdAt: data.created_at,
    };
  }

  const store = readLocalStore();
  const note: ShoeBoxNote = {
    id: crypto.randomUUID(),
    targetType,
    targetId,
    body: trimmed,
    status: "visible",
    leaderReply: null,
    createdAt: new Date().toISOString(),
  };
  store.shoeboxNotes.unshift(note);
  writeLocalStore(store);
  return note;
}

export async function updateShoeBoxNote(
  id: string,
  patch: { status?: ShoeBoxStatus; leaderReply?: string | null }
): Promise<ShoeBoxNote | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const updatePayload: Record<string, unknown> = {};
    if (patch.status) updatePayload.status = patch.status;
    if (patch.leaderReply !== undefined) updatePayload.leader_reply = patch.leaderReply;

    const { data, error } = await supabase
      .from("shoebox_notes")
      .update(updatePayload)
      .eq("id", id)
      .select("id, target_type, target_id, body, status, leader_reply, created_at")
      .single();

    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      targetType: data.target_type as TargetType,
      targetId: data.target_id,
      body: data.body,
      status: data.status as ShoeBoxStatus,
      leaderReply: data.leader_reply,
      createdAt: data.created_at,
    };
  }

  const store = readLocalStore();
  const note = store.shoeboxNotes.find((n) => n.id === id);
  if (!note) return null;
  if (patch.status) note.status = patch.status;
  if (patch.leaderReply !== undefined) note.leaderReply = patch.leaderReply;
  writeLocalStore(store);
  return note;
}

export async function deleteShoeBoxNote(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("shoebox_notes").delete().eq("id", id);
    if (error) throw error;
    return true;
  }

  const store = readLocalStore();
  const before = store.shoeboxNotes.length;
  store.shoeboxNotes = store.shoeboxNotes.filter((n) => n.id !== id);
  writeLocalStore(store);
  return store.shoeboxNotes.length < before;
}

// ============================================================================
// RATINGS
// ============================================================================

export async function getRatingSummary(
  targetType: TargetType,
  targetId: string
): Promise<RatingSummary> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("ratings")
      .select("stars")
      .eq("target_type", targetType)
      .eq("target_id", targetId);

    if (error) throw error;
    const rows = data || [];
    if (rows.length === 0) return { average: 0, count: 0 };
    const sum = rows.reduce((acc, r) => acc + Number(r.stars), 0);
    return {
      average: Number((sum / rows.length).toFixed(1)),
      count: rows.length,
    };
  }

  const store = readLocalStore();
  const matching = store.ratings.filter(
    (r) => r.targetType === targetType && r.targetId === targetId
  );
  if (matching.length === 0) return { average: 0, count: 0 };
  const sum = matching.reduce((acc, r) => acc + r.stars, 0);
  return {
    average: Number((sum / matching.length).toFixed(1)),
    count: matching.length,
  };
}

export async function getAllRatingsMap(): Promise<Record<string, RatingSummary>> {
  const grouped = new Map<string, { sum: number; count: number }>();
  const supabase = getSupabaseClient();

  if (supabase) {
    const { data, error } = await supabase
      .from("ratings")
      .select("target_type, target_id, stars");
    if (error) throw error;
    for (const row of data || []) {
      const key = `${row.target_type}:${row.target_id}`;
      const cur = grouped.get(key) || { sum: 0, count: 0 };
      cur.sum += Number(row.stars);
      cur.count += 1;
      grouped.set(key, cur);
    }
  } else {
    const store = readLocalStore();
    for (const row of store.ratings) {
      const key = `${row.targetType}:${row.targetId}`;
      const cur = grouped.get(key) || { sum: 0, count: 0 };
      cur.sum += row.stars;
      cur.count += 1;
      grouped.set(key, cur);
    }
  }

  const result: Record<string, RatingSummary> = {};
  for (const [key, val] of grouped.entries()) {
    result[key] = {
      average: Number((val.sum / val.count).toFixed(1)),
      count: val.count,
    };
  }
  return result;
}

export async function upsertRating(
  targetType: TargetType,
  targetId: string,
  stars: number,
  voterHash: string
): Promise<RatingSummary> {
  const clamped = Math.max(1, Math.min(5, Math.round(stars)));
  const supabase = getSupabaseClient();

  if (supabase) {
    const { error } = await supabase.from("ratings").upsert(
      {
        target_type: targetType,
        target_id: targetId,
        voter_hash: voterHash,
        stars: clamped,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "target_type,target_id,voter_hash" }
    );
    if (error) throw error;
    return getRatingSummary(targetType, targetId);
  }

  const store = readLocalStore();
  const existing = store.ratings.find(
    (r) =>
      r.targetType === targetType &&
      r.targetId === targetId &&
      r.voterHash === voterHash
  );
  if (existing) {
    existing.stars = clamped;
    existing.updatedAt = new Date().toISOString();
  } else {
    store.ratings.push({
      targetType,
      targetId,
      voterHash,
      stars: clamped,
      updatedAt: new Date().toISOString(),
    });
  }
  writeLocalStore(store);
  return getRatingSummary(targetType, targetId);
}

// ============================================================================
// PRAYER REQUEST WALL
// ============================================================================

export async function listPublicPrayers(): Promise<PrayerRequest[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("prayer_requests")
      .select("id, author_name, request_text, is_public, prayed_count, status, created_at")
      .eq("is_public", true)
      .eq("status", "visible")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) throw error;
    return (data || []).map((row) => ({
      id: row.id,
      authorName: row.author_name,
      requestText: row.request_text,
      isPublic: Boolean(row.is_public),
      prayedCount: Number(row.prayed_count || 0),
      status: row.status as PrayerStatus,
      createdAt: row.created_at,
    }));
  }

  const store = readLocalStore();
  return store.prayers
    .filter((p) => p.isPublic && p.status === "visible")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createPrayerRequest(input: {
  authorName?: string | null;
  requestText: string;
  isPublic: boolean;
}): Promise<PrayerRequest> {
  const cleanText = input.requestText.trim().slice(0, 800);
  const cleanAuthor = input.authorName?.trim().slice(0, 80) || null;
  const supabase = getSupabaseClient();

  if (supabase) {
    const { data, error } = await supabase
      .from("prayer_requests")
      .insert({
        author_name: cleanAuthor,
        request_text: cleanText,
        is_public: input.isPublic,
        prayed_count: 0,
        status: "visible",
      })
      .select("id, author_name, request_text, is_public, prayed_count, status, created_at")
      .single();

    if (error) throw error;
    return {
      id: data.id,
      authorName: data.author_name,
      requestText: data.request_text,
      isPublic: Boolean(data.is_public),
      prayedCount: Number(data.prayed_count || 0),
      status: data.status as PrayerStatus,
      createdAt: data.created_at,
    };
  }

  const store = readLocalStore();
  const prayer: PrayerRequest = {
    id: crypto.randomUUID(),
    authorName: cleanAuthor,
    requestText: cleanText,
    isPublic: input.isPublic,
    prayedCount: 0,
    status: "visible",
    createdAt: new Date().toISOString(),
  };
  store.prayers.unshift(prayer);
  writeLocalStore(store);
  return prayer;
}

export async function incrementPrayerCount(id: string): Promise<number | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data: current, error: getErr } = await supabase
      .from("prayer_requests")
      .select("prayed_count")
      .eq("id", id)
      .single();
    if (getErr || !current) return null;
    const nextCount = Number(current.prayed_count || 0) + 1;
    const { error: updErr } = await supabase
      .from("prayer_requests")
      .update({ prayed_count: nextCount })
      .eq("id", id);
    if (updErr) throw updErr;
    return nextCount;
  }

  const store = readLocalStore();
  const prayer = store.prayers.find((p) => p.id === id);
  if (!prayer) return null;
  prayer.prayedCount += 1;
  writeLocalStore(store);
  return prayer.prayedCount;
}

export async function updatePrayerStatus(
  id: string,
  status: PrayerStatus
): Promise<PrayerRequest | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("prayer_requests")
      .update({ status })
      .eq("id", id)
      .select("id, author_name, request_text, is_public, prayed_count, status, created_at")
      .single();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      authorName: data.author_name,
      requestText: data.request_text,
      isPublic: Boolean(data.is_public),
      prayedCount: Number(data.prayed_count || 0),
      status: data.status as PrayerStatus,
      createdAt: data.created_at,
    };
  }

  const store = readLocalStore();
  const prayer = store.prayers.find((p) => p.id === id);
  if (!prayer) return null;
  prayer.status = status;
  writeLocalStore(store);
  return prayer;
}

export async function deletePrayerRequest(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("prayer_requests").delete().eq("id", id);
    if (error) throw error;
    return true;
  }

  const store = readLocalStore();
  const before = store.prayers.length;
  store.prayers = store.prayers.filter((p) => p.id !== id);
  writeLocalStore(store);
  return store.prayers.length < before;
}

// ============================================================================
// BIBLE STUDY TOPIC SUGGESTIONS
// ============================================================================

export async function createTopicSuggestion(input: {
  topic: string;
  details?: string | null;
  suggestedBy?: string | null;
}): Promise<TopicSuggestion> {
  const cleanTopic = input.topic.trim().slice(0, 160);
  const cleanDetails = input.details?.trim().slice(0, 500) || null;
  const cleanBy = input.suggestedBy?.trim().slice(0, 80) || null;
  const supabase = getSupabaseClient();

  if (supabase) {
    const { data, error } = await supabase
      .from("topic_suggestions")
      .insert({
        topic: cleanTopic,
        details: cleanDetails,
        suggested_by: cleanBy,
        status: "new",
      })
      .select("id, topic, details, suggested_by, status, created_at")
      .single();

    if (error) throw error;
    return {
      id: data.id,
      topic: data.topic,
      details: data.details,
      suggestedBy: data.suggested_by,
      status: data.status as TopicStatus,
      createdAt: data.created_at,
    };
  }

  const store = readLocalStore();
  const item: TopicSuggestion = {
    id: crypto.randomUUID(),
    topic: cleanTopic,
    details: cleanDetails,
    suggestedBy: cleanBy,
    status: "new",
    createdAt: new Date().toISOString(),
  };
  store.topics.unshift(item);
  writeLocalStore(store);
  return item;
}

export async function updateTopicStatus(
  id: string,
  status: TopicStatus
): Promise<TopicSuggestion | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("topic_suggestions")
      .update({ status })
      .eq("id", id)
      .select("id, topic, details, suggested_by, status, created_at")
      .single();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      topic: data.topic,
      details: data.details,
      suggestedBy: data.suggested_by,
      status: data.status as TopicStatus,
      createdAt: data.created_at,
    };
  }

  const store = readLocalStore();
  const item = store.topics.find((t) => t.id === id);
  if (!item) return null;
  item.status = status;
  writeLocalStore(store);
  return item;
}

export async function deleteTopicSuggestion(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("topic_suggestions").delete().eq("id", id);
    if (error) throw error;
    return true;
  }

  const store = readLocalStore();
  const before = store.topics.length;
  store.topics = store.topics.filter((t) => t.id !== id);
  writeLocalStore(store);
  return store.topics.length < before;
}

// ============================================================================
// DINNER PROOF-OF-PAYMENT & TICKET CHECKLIST
// ============================================================================

export async function createPaymentSubmission(input: {
  fullName: string;
  phone: string;
  ticketsCount: number;
  paymentMethod: PaymentMethod;
  referenceCode: string;
  receiptDataUrl?: string | null;
  notes?: string | null;
}): Promise<PaymentSubmission> {
  const cleanName = input.fullName.trim().slice(0, 120);
  const cleanPhone = input.phone.trim().slice(0, 40);
  const ticketsCount = Math.max(1, Math.min(20, Math.round(input.ticketsCount || 1)));
  const cleanRef = input.referenceCode.trim().slice(0, 120);
  const cleanNotes = input.notes?.trim().slice(0, 300) || null;
  const cleanReceipt =
    input.receiptDataUrl &&
    input.receiptDataUrl.startsWith("data:image/") &&
    input.receiptDataUrl.length <= 350_000
      ? input.receiptDataUrl
      : null;

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("payment_submissions")
      .insert({
        full_name: cleanName,
        phone: cleanPhone,
        tickets_count: ticketsCount,
        payment_method: input.paymentMethod,
        reference_code: cleanRef,
        receipt_data_url: cleanReceipt,
        notes: cleanNotes,
        status: "pending",
      })
      .select(
        "id, full_name, phone, tickets_count, payment_method, reference_code, receipt_data_url, notes, status, created_at"
      )
      .single();

    if (error) throw error;
    return {
      id: data.id,
      fullName: data.full_name,
      phone: data.phone,
      ticketsCount: Number(data.tickets_count),
      paymentMethod: data.payment_method as PaymentMethod,
      referenceCode: data.reference_code,
      receiptDataUrl: data.receipt_data_url,
      notes: data.notes,
      status: data.status as PaymentStatus,
      createdAt: data.created_at,
    };
  }

  const store = readLocalStore();
  const sub: PaymentSubmission = {
    id: crypto.randomUUID(),
    fullName: cleanName,
    phone: cleanPhone,
    ticketsCount,
    paymentMethod: input.paymentMethod,
    referenceCode: cleanRef,
    receiptDataUrl: cleanReceipt,
    notes: cleanNotes,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  store.payments.unshift(sub);
  writeLocalStore(store);
  return sub;
}

export async function updatePaymentStatus(
  id: string,
  status: PaymentStatus
): Promise<PaymentSubmission | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("payment_submissions")
      .update({ status })
      .eq("id", id)
      .select(
        "id, full_name, phone, tickets_count, payment_method, reference_code, receipt_data_url, notes, status, created_at"
      )
      .single();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      fullName: data.full_name,
      phone: data.phone,
      ticketsCount: Number(data.tickets_count),
      paymentMethod: data.payment_method as PaymentMethod,
      referenceCode: data.reference_code,
      receiptDataUrl: data.receipt_data_url,
      notes: data.notes,
      status: data.status as PaymentStatus,
      createdAt: data.created_at,
    };
  }

  const store = readLocalStore();
  const item = store.payments.find((p) => p.id === id);
  if (!item) return null;
  item.status = status;
  writeLocalStore(store);
  return item;
}

export async function deletePaymentSubmission(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase
      .from("payment_submissions")
      .delete()
      .eq("id", id);
    if (error) throw error;
    return true;
  }

  const store = readLocalStore();
  const before = store.payments.length;
  store.payments = store.payments.filter((p) => p.id !== id);
  writeLocalStore(store);
  return store.payments.length < before;
}

// ============================================================================
// NO-CODE DYNAMIC CONTENT (ADMIN CMS)
// ============================================================================

export async function listDynamicContent(
  contentType?: DynamicContentType
): Promise<DynamicContentRecord[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    let query = supabase
      .from("dynamic_content")
      .select("id, content_type, slug, payload, created_at")
      .order("created_at", { ascending: false })
      .limit(150);

    if (contentType) {
      query = query.eq("content_type", contentType);
    }

    const { data, error } = await query;
    if (error) {
      // Gracefully tolerate missing table if user hasn't re-run latest schema yet
      console.warn("[listDynamicContent] warning:", error.message);
      return [];
    }
    return (data || []).map((row) => ({
      id: row.id,
      contentType: row.content_type as DynamicContentType,
      slug: row.slug,
      payload: row.payload as MinistryUpdate | BibleStudy | MinistryEvent,
      createdAt: row.created_at,
    }));
  }

  const store = readLocalStore();
  return store.dynamicContent
    .filter((item) => !contentType || item.contentType === contentType)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createDynamicContent(
  contentType: DynamicContentType,
  slug: string,
  payload: MinistryUpdate | BibleStudy | MinistryEvent
): Promise<DynamicContentRecord> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("dynamic_content")
      .insert({
        content_type: contentType,
        slug,
        payload,
      })
      .select("id, content_type, slug, payload, created_at")
      .single();
    if (error) throw error;
    return {
      id: data.id,
      contentType: data.content_type as DynamicContentType,
      slug: data.slug,
      payload: data.payload as MinistryUpdate | BibleStudy | MinistryEvent,
      createdAt: data.created_at,
    };
  }

  const store = readLocalStore();
  const record: DynamicContentRecord = {
    id: crypto.randomUUID(),
    contentType,
    slug,
    payload,
    createdAt: new Date().toISOString(),
  };
  store.dynamicContent.unshift(record);
  writeLocalStore(store);
  return record;
}

export async function deleteDynamicContent(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from("dynamic_content").delete().eq("id", id);
    if (error) throw error;
    return true;
  }

  const store = readLocalStore();
  const before = store.dynamicContent.length;
  store.dynamicContent = store.dynamicContent.filter((c) => c.id !== id);
  writeLocalStore(store);
  return store.dynamicContent.length < before;
}

export async function getAllUpdates(): Promise<MinistryUpdate[]> {
  const dynamic = await listDynamicContent("update");
  const extra = dynamic.map((d) => d.payload as MinistryUpdate);
  return [...extra, ...HOME_UPDATES];
}

export async function getAllStudies(): Promise<BibleStudy[]> {
  const dynamic = await listDynamicContent("study");
  const extra = dynamic.map((d) => d.payload as BibleStudy);
  const seen = new Set<string>();
  return [...extra, ...STUDIES].filter((s) => {
    if (seen.has(s.id)) return false;
    seen.add(s.id);
    return true;
  });
}

export async function getMergedStudyById(id: string): Promise<BibleStudy | undefined> {
  const all = await getAllStudies();
  return all.find((s) => s.id === id);
}

export async function getAllEvents(): Promise<MinistryEvent[]> {
  const dynamic = await listDynamicContent("event");
  const extra = dynamic.map((d) => d.payload as MinistryEvent);
  const seen = new Set<string>();
  return [...extra, ...EVENTS].filter((e) => {
    if (seen.has(e.id)) return false;
    seen.add(e.id);
    return true;
  });
}

export async function getMergedEventById(id: string): Promise<MinistryEvent | undefined> {
  const all = await getAllEvents();
  return all.find((e) => e.id === id);
}

// ============================================================================
// ANALYTICS / SERVICE USAGE TRACKING
// ============================================================================

export async function recordAnalyticsEvent(input: {
  eventName: string;
  label?: string | null;
  targetId?: string | null;
  path?: string | null;
}): Promise<void> {
  const supabase = getSupabaseClient();
  const cleanName = input.eventName.slice(0, 80);
  const cleanLabel = input.label ? input.label.slice(0, 140) : null;
  const cleanTarget = input.targetId ? input.targetId.slice(0, 120) : null;
  const cleanPath = input.path ? input.path.slice(0, 180) : null;

  if (supabase) {
    const { error } = await supabase.from("analytics_events").insert({
      event_name: cleanName,
      label: cleanLabel,
      target_id: cleanTarget,
      path: cleanPath,
    });
    if (error) throw error;
    return;
  }

  const store = readLocalStore();
  store.analyticsEvents.unshift({
    id: crypto.randomUUID(),
    eventName: cleanName,
    label: cleanLabel,
    targetId: cleanTarget,
    path: cleanPath,
    createdAt: new Date().toISOString(),
  });
  if (store.analyticsEvents.length > 5000) {
    store.analyticsEvents = store.analyticsEvents.slice(0, 5000);
  }
  writeLocalStore(store);
}

export async function recordPageVisit(input: {
  sessionId: string;
  path: string;
  durationSeconds: number;
  deviceType: string;
  os: string;
  browser: string;
  city: string;
  country: string;
}): Promise<void> {
  const supabase = getSupabaseClient();
  const cleanSession = input.sessionId.slice(0, 80);
  const cleanPath = (input.path || "/").slice(0, 180);
  const cleanDuration = Math.max(
    0,
    Math.min(7200, Math.round(input.durationSeconds || 0))
  );
  const cleanDevice = input.deviceType.slice(0, 40);
  const cleanOs = input.os.slice(0, 50);
  const cleanBrowser = input.browser.slice(0, 50);
  const cleanCity = input.city.slice(0, 80);
  const cleanCountry = input.country.slice(0, 16);

  if (supabase) {
    const { error } = await supabase.from("page_visits").insert({
      session_id: cleanSession,
      path: cleanPath,
      duration_seconds: cleanDuration,
      device_type: cleanDevice,
      os: cleanOs,
      browser: cleanBrowser,
      city: cleanCity,
      country: cleanCountry,
    });
    if (error) {
      // Gracefully warn if schema hasn't been updated yet
      console.warn("[recordPageVisit] warning:", error.message);
    }
    return;
  }

  const store = readLocalStore();
  store.pageVisits.unshift({
    id: crypto.randomUUID(),
    sessionId: cleanSession,
    path: cleanPath,
    durationSeconds: cleanDuration,
    deviceType: cleanDevice,
    os: cleanOs,
    browser: cleanBrowser,
    city: cleanCity,
    country: cleanCountry,
    createdAt: new Date().toISOString(),
  });
  if (store.pageVisits.length > 5000) {
    store.pageVisits = store.pageVisits.slice(0, 5000);
  }
  writeLocalStore(store);
}

export async function getAdminDashboardData(
  daysFilter: number | null = null
): Promise<AnalyticsDashboardData> {
  const supabase = getSupabaseClient();
  let events: AnalyticsEventRecord[] = [];
  let shoeboxNotes: ShoeBoxNote[] = [];
  let prayers: PrayerRequest[] = [];
  let topics: TopicSuggestion[] = [];
  let payments: PaymentSubmission[] = [];
  let dynamicContent: DynamicContentRecord[] = [];
  let pageVisits: PageVisitRecord[] = [];
  let visitorTableMissing = false;

  if (supabase) {
    let evQuery = supabase
      .from("analytics_events")
      .select("id, event_name, label, target_id, path, created_at")
      .order("created_at", { ascending: false })
      .limit(2000);

    let visitsQuery = supabase
      .from("page_visits")
      .select(
        "id, session_id, path, duration_seconds, device_type, os, browser, city, country, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(2000);

    if (daysFilter && daysFilter > 0) {
      const since = new Date(Date.now() - daysFilter * 86400_000).toISOString();
      evQuery = evQuery.gte("created_at", since);
      visitsQuery = visitsQuery.gte("created_at", since);
    }

    const [
      evRes,
      notesRes,
      prayerRes,
      topicRes,
      paymentRes,
      contentRes,
      visitsRes,
    ] = await Promise.all([
      evQuery,
      supabase
        .from("shoebox_notes")
        .select("id, target_type, target_id, body, status, leader_reply, created_at")
        .order("created_at", { ascending: false })
        .limit(250),
      supabase
        .from("prayer_requests")
        .select("id, author_name, request_text, is_public, prayed_count, status, created_at")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("topic_suggestions")
        .select("id, topic, details, suggested_by, status, created_at")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("payment_submissions")
        .select(
          "id, full_name, phone, tickets_count, payment_method, reference_code, receipt_data_url, notes, status, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(300),
      supabase
        .from("dynamic_content")
        .select("id, content_type, slug, payload, created_at")
        .order("created_at", { ascending: false })
        .limit(150),
      visitsQuery,
    ]);

    if (evRes.error) throw evRes.error;
    if (notesRes.error) throw notesRes.error;

    if (visitsRes.error) {
      visitorTableMissing = true;
    } else {
      pageVisits = (visitsRes.data || []).map((row) => ({
        id: row.id,
        sessionId: row.session_id,
        path: row.path,
        durationSeconds: Number(row.duration_seconds || 0),
        deviceType: row.device_type || "Unknown",
        os: row.os || "Unknown OS",
        browser: row.browser || "Browser",
        city: row.city || "Unknown",
        country: row.country || "",
        createdAt: row.created_at,
      }));
    }

    events = (evRes.data || []).map((row) => ({
      id: row.id,
      eventName: row.event_name,
      label: row.label,
      targetId: row.target_id,
      path: row.path,
      createdAt: row.created_at,
    }));

    shoeboxNotes = (notesRes.data || []).map((row) => ({
      id: row.id,
      targetType: row.target_type as TargetType,
      targetId: row.target_id,
      body: row.body,
      status: row.status as ShoeBoxStatus,
      leaderReply: row.leader_reply,
      createdAt: row.created_at,
    }));

    prayers = (prayerRes.data || []).map((row) => ({
      id: row.id,
      authorName: row.author_name,
      requestText: row.request_text,
      isPublic: Boolean(row.is_public),
      prayedCount: Number(row.prayed_count || 0),
      status: row.status as PrayerStatus,
      createdAt: row.created_at,
    }));

    topics = (topicRes.data || []).map((row) => ({
      id: row.id,
      topic: row.topic,
      details: row.details,
      suggestedBy: row.suggested_by,
      status: row.status as TopicStatus,
      createdAt: row.created_at,
    }));

    payments = (paymentRes.data || []).map((row) => ({
      id: row.id,
      fullName: row.full_name,
      phone: row.phone,
      ticketsCount: Number(row.tickets_count),
      paymentMethod: row.payment_method as PaymentMethod,
      referenceCode: row.reference_code,
      receiptDataUrl: row.receipt_data_url,
      notes: row.notes,
      status: row.status as PaymentStatus,
      createdAt: row.created_at,
    }));

    dynamicContent = (contentRes.data || []).map((row) => ({
      id: row.id,
      contentType: row.content_type as DynamicContentType,
      slug: row.slug,
      payload: row.payload as MinistryUpdate | BibleStudy | MinistryEvent,
      createdAt: row.created_at,
    }));
  } else {
    const store = readLocalStore();
    const cutoff =
      daysFilter && daysFilter > 0 ? Date.now() - daysFilter * 86400_000 : 0;
    events = store.analyticsEvents.filter(
      (ev) => !cutoff || new Date(ev.createdAt).getTime() >= cutoff
    );
    shoeboxNotes = [...store.shoeboxNotes].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    prayers = [...store.prayers].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    topics = [...store.topics].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    payments = [...store.payments].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    dynamicContent = [...store.dynamicContent].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    pageVisits = store.pageVisits.filter(
      (v) => !cutoff || new Date(v.createdAt).getTime() >= cutoff
    );
  }

  const now = Date.now();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const sevenDaysAgo = now - 7 * 86400_000;

  let clicksToday = 0;
  let clicksLast7Days = 0;
  const countsByEvent = new Map<string, number>();
  const countsByTarget = new Map<string, { label: string; count: number }>();

  for (const ev of events) {
    const ts = new Date(ev.createdAt).getTime();
    if (ts >= startOfToday.getTime()) clicksToday += 1;
    if (ts >= sevenDaysAgo) clicksLast7Days += 1;

    countsByEvent.set(ev.eventName, (countsByEvent.get(ev.eventName) || 0) + 1);

    if (ev.targetId) {
      const key = `${ev.eventName}:${ev.targetId}`;
      const cur = countsByTarget.get(key) || {
        label: ev.label || ev.targetId,
        count: 0,
      };
      cur.count += 1;
      countsByTarget.set(key, cur);
    }
  }

  const allKnownEvents = Object.keys(EVENT_CATALOG) as TrackEventName[];
  const breakdownKeys = new Set<string>([
    ...allKnownEvents,
    ...countsByEvent.keys(),
  ]);

  const breakdown: AnalyticsBreakdownItem[] = Array.from(breakdownKeys)
    .map((eventName) => {
      const meta = EVENT_CATALOG[eventName as TrackEventName];
      return {
        eventName,
        title: meta?.title || eventName,
        category: meta?.category || "Engagement",
        count: countsByEvent.get(eventName) || 0,
      };
    })
    .sort((a, b) => b.count - a.count);

  const topTargets = Array.from(countsByTarget.entries())
    .map(([key, val]) => ({ key, label: val.label, count: val.count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const ratingsSummary = await getAllRatingsMap();

  // Aggregate Visitor Analytics (Device, City, Time-on-Tab)
  const uniqueSessionsSet = new Set<string>();
  const pageStatsMap = new Map<string, { views: number; totalSeconds: number }>();
  const deviceTypeMap = new Map<string, number>();
  const deviceDetailMap = new Map<string, number>();
  const cityMap = new Map<string, { city: string; country: string; count: number }>();
  let totalDuration = 0;

  for (const v of pageVisits) {
    // Normalize any earlier rows saved as generic "Mobile" into iOS or Android
    if (v.deviceType === "Mobile") {
      const osLower = v.os.toLowerCase();
      if (osLower.includes("ios") || osLower.includes("iphone") || osLower.includes("ipad")) {
        v.deviceType = "iOS";
      } else if (osLower.includes("android")) {
        v.deviceType = "Android";
      } else {
        v.deviceType = "Other Mobile";
      }
    }

    uniqueSessionsSet.add(v.sessionId);
    totalDuration += v.durationSeconds;

    const pStat = pageStatsMap.get(v.path) || { views: 0, totalSeconds: 0 };
    pStat.views += 1;
    pStat.totalSeconds += v.durationSeconds;
    pageStatsMap.set(v.path, pStat);

    deviceTypeMap.set(v.deviceType, (deviceTypeMap.get(v.deviceType) || 0) + 1);
    const detailKey = `${v.os} · ${v.browser}`;
    deviceDetailMap.set(detailKey, (deviceDetailMap.get(detailKey) || 0) + 1);

    const cityKey = `${v.city}|${v.country}`;
    const cStat = cityMap.get(cityKey) || {
      city: v.city,
      country: v.country,
      count: 0,
    };
    cStat.count += 1;
    cityMap.set(cityKey, cStat);
  }

  const visitorAnalytics: VisitorAnalyticsSummary = {
    tableMissing: visitorTableMissing,
    totalPageViews: pageVisits.length,
    uniqueSessions: uniqueSessionsSet.size,
    avgDurationSeconds:
      pageVisits.length > 0 ? Math.round(totalDuration / pageVisits.length) : 0,
    byPage: Array.from(pageStatsMap.entries())
      .map(([p, stat]) => ({
        path: p,
        views: stat.views,
        avgSeconds: Math.round(stat.totalSeconds / stat.views),
        totalSeconds: stat.totalSeconds,
      }))
      .sort((a, b) => b.views - a.views),
    byDeviceType: Array.from(deviceTypeMap.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count),
    byDeviceDetail: Array.from(deviceDetailMap.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 12),
    byCity: Array.from(cityMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 15),
    recentVisits: pageVisits.slice(0, 50),
  };

  return {
    backendMode: getStorageMode(),
    totalClicks: events.length,
    clicksLast7Days,
    clicksToday,
    breakdown,
    topTargets,
    recentEvents: events.slice(0, 40),
    shoeboxNotes,
    ratingsSummary,
    prayers,
    topics,
    payments,
    dynamicContent,
    visitorAnalytics,
  };
}

// ============================================================================
// COMMUNITY BOARD (BOOK COMMENTS, QUESTIONS, SABBATH SCHOOL REFLECTIONS, REPLIES)
// Stored safely in shoebox_notes with namespaced target_id ('board:*' / 'reply:*')
// so it works immediately on existing Supabase deployments with zero schema migration.
// ============================================================================

export type CommunityPostKind =
  | "book-comment"
  | "book-question"
  | "book-highlight"
  | "ss-reflection"
  | "study-icebreaker"
  | "burden-basket";

export interface CommunityReply {
  id: string;
  parentId: string;
  authorName: string | null;
  body: string;
  createdAt: string;
}

export type CommunityReactionType = "amen" | "insight" | "praying";

export interface CommunityPost {
  id: string;
  kind: CommunityPostKind;
  contextId: string;
  contextLabel: string;
  promptQuestion: string | null;
  authorName: string | null;
  body: string;
  createdAt: string;
  replies: CommunityReply[];
  reactions?: Record<CommunityReactionType, number>;
}

interface EncodedCommunityPayload {
  a?: string | null; // authorName
  l?: string; // contextLabel
  q?: string | null; // promptQuestion
  t: string; // text body
}

function encodeCommunityBody(payload: EncodedCommunityPayload): string {
  const author = payload.a ? payload.a.trim().slice(0, 48) : null;
  const label = payload.l ? payload.l.trim().slice(0, 72) : "";
  const prompt = payload.q ? payload.q.trim().slice(0, 120) : null;
  let text = payload.t.trim().slice(0, 320);

  const build = (t: string) => {
    const obj: EncodedCommunityPayload = { t };
    if (author) obj.a = author;
    if (label) obj.l = label;
    if (prompt) obj.q = prompt;
    return JSON.stringify(obj);
  };

  let raw = build(text);
  while (raw.length > 495 && text.length > 20) {
    text = text.slice(0, text.length - 20);
    raw = build(text);
  }
  return raw;
}

function decodeCommunityBody(raw: string): EncodedCommunityPayload {
  try {
    const parsed = JSON.parse(raw) as Partial<EncodedCommunityPayload>;
    if (parsed && typeof parsed.t === "string") {
      return {
        a: typeof parsed.a === "string" ? parsed.a : null,
        l: typeof parsed.l === "string" ? parsed.l : "",
        q: typeof parsed.q === "string" ? parsed.q : null,
        t: parsed.t,
      };
    }
  } catch {
    // Plain text fallback
  }
  return { a: null, l: "", q: null, t: raw };
}

export async function listCommunityPosts(filters?: {
  kind?: CommunityPostKind;
  contextId?: string;
  limit?: number;
}): Promise<CommunityPost[]> {
  const limit = Math.min(200, Math.max(10, filters?.limit ?? 120));
  const supabase = getSupabaseClient();

  let rawPosts: { id: string; target_id: string; body: string; created_at: string }[] = [];
  let rawReplies: { id: string; target_id: string; body: string; created_at: string }[] = [];

  const targetPrefix = filters?.kind
    ? filters.contextId
      ? `board:${filters.kind}:${filters.contextId}`
      : `board:${filters.kind}:%`
    : filters?.contextId
    ? `board:%:${filters.contextId}`
    : "board:%";

  if (supabase) {
    let q = supabase
      .from("shoebox_notes")
      .select("id, target_id, body, created_at")
      .eq("target_type", "study")
      .in("status", ["visible", "answered"])
      .order("created_at", { ascending: false })
      .limit(limit);

    if (targetPrefix.includes("%")) {
      q = q.like("target_id", targetPrefix);
    } else {
      q = q.eq("target_id", targetPrefix);
    }

    const { data, error } = await q;
    if (error) throw error;
    rawPosts = data || [];

    if (rawPosts.length > 0) {
      const replyTargets = rawPosts.map((p) => `reply:${p.id}`);
      const reactTargets = rawPosts.map((p) => `react:${p.id}`);
      const { data: rData, error: rErr } = await supabase
        .from("shoebox_notes")
        .select("id, target_id, body, created_at")
        .eq("target_type", "study")
        .in("target_id", [...replyTargets, ...reactTargets])
        .in("status", ["visible", "answered"])
        .order("created_at", { ascending: true })
        .limit(800);
      if (!rErr && rData) {
        rawReplies = rData;
      }
    }
  } else {
    const store = readLocalStore();
    rawPosts = store.shoeboxNotes
      .filter((n) => {
        if (n.targetType !== "study" || n.status === "hidden") return false;
        if (!n.targetId.startsWith("board:")) return false;
        const parts = n.targetId.split(":");
        const kind = parts[1];
        const ctxId = parts.slice(2).join(":");
        if (filters?.kind && kind !== filters.kind) return false;
        if (filters?.contextId && ctxId !== filters.contextId) return false;
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit)
      .map((n) => ({
        id: n.id,
        target_id: n.targetId,
        body: n.body,
        created_at: n.createdAt,
      }));

    const postIdSet = new Set([
      ...rawPosts.map((p) => `reply:${p.id}`),
      ...rawPosts.map((p) => `react:${p.id}`),
    ]);
    rawReplies = store.shoeboxNotes
      .filter(
        (n) =>
          n.targetType === "study" &&
          n.status !== "hidden" &&
          postIdSet.has(n.targetId)
      )
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((n) => ({
        id: n.id,
        target_id: n.targetId,
        body: n.body,
        created_at: n.createdAt,
      }));
  }

  const repliesByParent = new Map<string, CommunityReply[]>();
  const reactionsByParent = new Map<
    string,
    Record<CommunityReactionType, number>
  >();
  for (const r of rawReplies) {
    if (r.target_id.startsWith("react:")) {
      const parentId = r.target_id.replace(/^react:/, "");
      const rx = r.body.replace(/^rx:/, "") as CommunityReactionType;
      if (rx === "amen" || rx === "insight" || rx === "praying") {
        const counts = reactionsByParent.get(parentId) || {
          amen: 0,
          insight: 0,
          praying: 0,
        };
        counts[rx] += 1;
        reactionsByParent.set(parentId, counts);
      }
      continue;
    }
    const parentId = r.target_id.replace(/^reply:/, "");
    const decoded = decodeCommunityBody(r.body);
    const list = repliesByParent.get(parentId) || [];
    list.push({
      id: r.id,
      parentId,
      authorName: decoded.a || null,
      body: decoded.t,
      createdAt: r.created_at,
    });
    repliesByParent.set(parentId, list);
  }

  return rawPosts.map((row) => {
    const parts = row.target_id.split(":");
    const kind = (parts[1] || "book-comment") as CommunityPostKind;
    const contextId = parts.slice(2).join(":");
    const decoded = decodeCommunityBody(row.body);
    return {
      id: row.id,
      kind,
      contextId,
      contextLabel: decoded.l || contextId,
      promptQuestion: decoded.q || null,
      authorName: decoded.a || null,
      body: decoded.t,
      createdAt: row.created_at,
      replies: repliesByParent.get(row.id) || [],
      reactions: reactionsByParent.get(row.id) || {
        amen: 0,
        insight: 0,
        praying: 0,
      },
    };
  });
}

export async function createCommunityPost(input: {
  kind: CommunityPostKind;
  contextId: string;
  contextLabel: string;
  promptQuestion?: string | null;
  authorName?: string | null;
  body: string;
}): Promise<CommunityPost> {
  const safeContextId = input.contextId.replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 80);
  const encoded = encodeCommunityBody({
    a: input.authorName || null,
    l: input.contextLabel,
    q: input.promptQuestion || null,
    t: input.body,
  });

  const created = await createShoeBoxNote(
    "study",
    `board:${input.kind}:${safeContextId}`,
    encoded
  );
  const decoded = decodeCommunityBody(created.body);

  return {
    id: created.id,
    kind: input.kind,
    contextId: safeContextId,
    contextLabel: decoded.l || input.contextLabel,
    promptQuestion: decoded.q || null,
    authorName: decoded.a || null,
    body: decoded.t,
    createdAt: created.createdAt,
    replies: [],
  };
}

export async function createCommunityReply(input: {
  parentId: string;
  authorName?: string | null;
  body: string;
}): Promise<CommunityReply> {
  const encoded = encodeCommunityBody({
    a: input.authorName || null,
    t: input.body,
  });
  const created = await createShoeBoxNote(
    "study",
    `reply:${input.parentId}`,
    encoded
  );
  const decoded = decodeCommunityBody(created.body);
  return {
    id: created.id,
    parentId: input.parentId,
    authorName: decoded.a || null,
    body: decoded.t,
    createdAt: created.createdAt,
  };
}

export async function addCommunityReaction(
  parentId: string,
  reaction: CommunityReactionType
): Promise<void> {
  await createShoeBoxNote("study", `react:${parentId}`, `rx:${reaction}`);
}

// ============================================================================
// LIVE COMMUNITY POLLS (Stored safely in shoebox_notes as target_id = 'poll:*')
// ============================================================================

export async function getAllPollTallies(
  pollIds: string[]
): Promise<Record<string, number[]>> {
  const supabase = getSupabaseClient();
  const targets = pollIds.map((id) => `poll:${id}`);
  let rows: { target_id: string; body: string }[] = [];

  if (supabase) {
    const { data, error } = await supabase
      .from("shoebox_notes")
      .select("target_id, body")
      .eq("target_type", "study")
      .in("target_id", targets)
      .in("status", ["visible", "answered"])
      .limit(2000);
    if (!error && data) {
      rows = data;
    }
  } else {
    const store = readLocalStore();
    const tSet = new Set(targets);
    rows = store.shoeboxNotes
      .filter(
        (n) =>
          n.targetType === "study" &&
          n.status !== "hidden" &&
          tSet.has(n.targetId)
      )
      .map((n) => ({ target_id: n.targetId, body: n.body }));
  }

  const tallies: Record<string, number[]> = {};
  for (const id of pollIds) {
    tallies[id] = [0, 0, 0, 0];
  }

  for (const row of rows) {
    const pollId = row.target_id.replace(/^poll:/, "");
    const match = row.body.match(/^vote:(\d+)$/);
    if (!match) continue;
    const idx = Number(match[1]);
    if (Number.isInteger(idx) && idx >= 0 && idx < 4 && tallies[pollId]) {
      tallies[pollId][idx] += 1;
    }
  }
  return tallies;
}

export async function castPollVote(
  pollId: string,
  optionIdx: number
): Promise<void> {
  await createShoeBoxNote("study", `poll:${pollId}`, `vote:${optionIdx}`);
}

// ============================================================================
// SABBATH CHECK-IN & WEEKLY HEADCOUNT RSVP (Zero-migration shoebox_notes storage)
// ============================================================================

export type CheckInMood =
  | "grateful"
  | "need-peace"
  | "locked-in"
  | "exhausted"
  | "excited";

export interface CheckInEntry {
  id: string;
  mood: CheckInMood;
  authorName: string | null;
  note: string | null;
  createdAt: string;
}

export interface SabbathRsvpSummary {
  weekKey: string;
  totalAttendees: number;
  rsvpCount: number;
  bringingFriends: number;
}

export function getUpcomingSabbathKey(now = new Date()): string {
  const d = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  const day = d.getUTCDay(); // 0=Sun .. 6=Sat
  const diffToSat = (6 - day + 7) % 7;
  d.setUTCDate(d.getUTCDate() + diffToSat);
  return d.toISOString().slice(0, 10);
}

const VALID_MOODS: CheckInMood[] = [
  "grateful",
  "need-peace",
  "locked-in",
  "exhausted",
  "excited",
];

export async function listWeeklyCheckIns(
  weekKey = getUpcomingSabbathKey()
): Promise<CheckInEntry[]> {
  const targetId = `checkin:${weekKey}`;
  const notes = await listShoeBoxNotes("study", targetId);
  const entries: CheckInEntry[] = [];

  for (const n of notes) {
    try {
      const parsed = JSON.parse(n.body) as {
        m?: string;
        a?: string | null;
        t?: string | null;
      };
      if (parsed.m && VALID_MOODS.includes(parsed.m as CheckInMood)) {
        entries.push({
          id: n.id,
          mood: parsed.m as CheckInMood,
          authorName:
            typeof parsed.a === "string" && parsed.a.trim()
              ? parsed.a.trim()
              : null,
          note:
            typeof parsed.t === "string" && parsed.t.trim()
              ? parsed.t.trim()
              : null,
          createdAt: n.createdAt,
        });
      }
    } catch {
      // Ignore malformed rows
    }
  }
  return entries.slice(0, 40);
}

export async function createWeeklyCheckIn(input: {
  mood: CheckInMood;
  authorName?: string | null;
  note?: string | null;
  weekKey?: string;
}): Promise<CheckInEntry> {
  const weekKey = input.weekKey || getUpcomingSabbathKey();
  const payload: { m: CheckInMood; a?: string; t?: string } = {
    m: input.mood,
  };
  const cleanAuthor = input.authorName?.trim().slice(0, 36);
  const cleanNote = input.note?.trim().slice(0, 90);
  if (cleanAuthor) payload.a = cleanAuthor;
  if (cleanNote) payload.t = cleanNote;

  const created = await createShoeBoxNote(
    "study",
    `checkin:${weekKey}`,
    JSON.stringify(payload)
  );
  return {
    id: created.id,
    mood: input.mood,
    authorName: cleanAuthor || null,
    note: cleanNote || null,
    createdAt: created.createdAt,
  };
}

export async function getWeeklyRsvpSummary(
  weekKey = getUpcomingSabbathKey()
): Promise<SabbathRsvpSummary> {
  const notes = await listShoeBoxNotes("study", `rsvp:${weekKey}`);
  let totalAttendees = 0;
  let rsvpCount = 0;
  let bringingFriends = 0;

  for (const n of notes) {
    const match = n.body.match(/^rsvp:([12])$/);
    if (!match) continue;
    const count = Number(match[1]);
    rsvpCount += 1;
    totalAttendees += count;
    if (count === 2) bringingFriends += 1;
  }

  return {
    weekKey,
    totalAttendees,
    rsvpCount,
    bringingFriends,
  };
}

export async function addWeeklyRsvp(
  guests: 1 | 2,
  weekKey = getUpcomingSabbathKey()
): Promise<SabbathRsvpSummary> {
  await createShoeBoxNote("study", `rsvp:${weekKey}`, `rsvp:${guests}`);
  return getWeeklyRsvpSummary(weekKey);
}

// ============================================================================
// INTERACTIVE SABBATH AFTERNOON TOPIC VOTER (Zero-migration shoebox_notes)
// ============================================================================

export interface VotableStudyTopic {
  id: string;
  title: string;
  note: string;
  votes: number;
  isCustom?: boolean;
}

const DEFAULT_VOTABLE_TOPICS: Omit<VotableStudyTopic, "votes">[] = [
  {
    id: "finances-tithing",
    title: "Faith, Finances & Tithing",
    note: "Budgeting on a starter income, generosity, and trusting God with money.",
  },
  {
    id: "purpose-career",
    title: "Purpose, Career & Calling",
    note: "Navigating university, job hunting, and discovering God's direction.",
  },
  {
    id: "friendships-boundaries",
    title: "Friendships, Boundaries & Loneliness",
    note: "Building honest Christian community without cliques or burnout.",
  },
  {
    id: "prayer-feels-real",
    title: "Prayer That Actually Feels Real",
    note: "Moving past routine words when heaven feels quiet.",
  },
  {
    id: "social-media-focus",
    title: "Social Media, Comparison & Focus",
    note: "Guarding your peace, attention, and joy in a noisy digital world.",
  },
  {
    id: "hearing-gods-voice",
    title: "Hearing God's Voice in Big Decisions",
    note: "Telling peace from fear when choosing a relationship, job, or path.",
  },
];

export async function listVotableTopics(): Promise<VotableStudyTopic[]> {
  const supabase = getSupabaseClient();
  let customRows: { body: string }[] = [];
  let voteRows: { target_id: string }[] = [];

  if (supabase) {
    const [customRes, voteRes] = await Promise.all([
      supabase
        .from("shoebox_notes")
        .select("body")
        .eq("target_type", "study")
        .eq("target_id", "topic-custom")
        .in("status", ["visible", "answered"])
        .order("created_at", { ascending: false })
        .limit(40),
      supabase
        .from("shoebox_notes")
        .select("target_id")
        .eq("target_type", "study")
        .like("target_id", "topic-vote:%")
        .in("status", ["visible", "answered"])
        .limit(2000),
    ]);
    if (!customRes.error && customRes.data) customRows = customRes.data;
    if (!voteRes.error && voteRes.data) voteRows = voteRes.data;
  } else {
    const store = readLocalStore();
    customRows = store.shoeboxNotes
      .filter(
        (n) =>
          n.targetType === "study" &&
          n.status !== "hidden" &&
          n.targetId === "topic-custom"
      )
      .map((n) => ({ body: n.body }));
    voteRows = store.shoeboxNotes
      .filter(
        (n) =>
          n.targetType === "study" &&
          n.status !== "hidden" &&
          n.targetId.startsWith("topic-vote:")
      )
      .map((n) => ({ target_id: n.targetId }));
  }

  const voteCounts = new Map<string, number>();
  for (const row of voteRows) {
    const tid = row.target_id.replace(/^topic-vote:/, "");
    voteCounts.set(tid, (voteCounts.get(tid) || 0) + 1);
  }

  const topicsMap = new Map<string, VotableStudyTopic>();
  for (const base of DEFAULT_VOTABLE_TOPICS) {
    topicsMap.set(base.id, {
      ...base,
      votes: voteCounts.get(base.id) || 0,
    });
  }

  for (const row of customRows) {
    try {
      const parsed = JSON.parse(row.body) as {
        id?: string;
        title?: string;
        note?: string;
      };
      if (parsed.id && parsed.title && !topicsMap.has(parsed.id)) {
        topicsMap.set(parsed.id, {
          id: parsed.id,
          title: parsed.title,
          note: parsed.note || "Suggested by a Young Adults member",
          votes: voteCounts.get(parsed.id) || 0,
          isCustom: true,
        });
      }
    } catch {
      // Ignore malformed rows
    }
  }

  return Array.from(topicsMap.values()).sort(
    (a, b) => b.votes - a.votes || a.title.localeCompare(b.title)
  );
}

export async function upvoteStudyTopic(
  topicId: string
): Promise<VotableStudyTopic[]> {
  const safeId = topicId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 60);
  if (safeId) {
    await createShoeBoxNote("study", `topic-vote:${safeId}`, "upvote:1");
  }
  return listVotableTopics();
}

export async function addVotableStudyTopic(input: {
  title: string;
  note?: string | null;
}): Promise<VotableStudyTopic[]> {
  const cleanTitle = input.title.trim().slice(0, 85);
  const cleanNote = input.note?.trim().slice(0, 140) || "Suggested by a Young Adults member";
  const slugBase = cleanTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
  const id = `c-${slugBase || "topic"}-${Date.now().toString(36).slice(-4)}`;

  await createShoeBoxNote(
    "study",
    "topic-custom",
    JSON.stringify({ id, title: cleanTitle, note: cleanNote })
  );
  // Auto-cast the suggester's first vote!
  await createShoeBoxNote("study", `topic-vote:${id}`, "upvote:1");
  return listVotableTopics();
}
