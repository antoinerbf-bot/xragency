// ── Persistent Server-Side Analytics Store (o2switch / Node.js fallback when Supabase tables are not created) ──

import fs from "node:fs";
import path from "node:path";

export interface StoredSession {
  id: string;
  visitor_id: string;
  started_at: string;
  last_seen_at: string;
  duration_sec: number;
  page_count: number;
  max_scroll_depth: number;
  entry_path: string;
  exit_path: string;
  referrer: string | null;
  referrer_domain: string | null;
  traffic_source: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  gclid: string | null;
  fbclid: string | null;
  device_type: "mobile" | "tablet" | "desktop";
  browser: string | null;
  os: string | null;
  screen_width: number | null;
  screen_height: number | null;
  language: string | null;
  country: string | null;
  city: string | null;
  region: string | null;
  postal?: string | null;
  isp?: string | null;
  timezone?: string | null;
  is_returning: boolean;
  is_bounce: boolean;
  converted: boolean;
  conversion_type: string | null;
  lead_name: string | null;
  lead_email: string | null;
  lead_company: string | null;
  max_diagnostic_step: number;
  cart_services: string[];
  rage_clicks: number;
}

export interface StoredEvent {
  id: string;
  session_id: string;
  visitor_id: string;
  event_type: string;
  event_name: string;
  path: string;
  section: string | null;
  element_text: string | null;
  metadata: Record<string, unknown>;
  scroll_depth: number | null;
  time_on_page_sec: number | null;
  created_at: string;
}

interface AnalyticsStoreData {
  sessions: Record<string, StoredSession>;
  events: StoredEvent[];
}

const MAX_SESSIONS = 3000;
const MAX_EVENTS = 25000;

function getStorePath(): string {
  const baseDir = process.env.ANALYTICS_DATA_DIR || process.env.HOME || process.cwd();
  return path.join(baseDir, ".xr-analytics-store.json");
}

let memoryStore: AnalyticsStoreData | null = null;
let flushPending = false;

function loadStore(): AnalyticsStoreData {
  if (memoryStore) return memoryStore;
  const filePath = getStorePath();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<AnalyticsStoreData>;
      memoryStore = {
        sessions: parsed.sessions && typeof parsed.sessions === "object" ? parsed.sessions : {},
        events: Array.isArray(parsed.events) ? parsed.events : [],
      };
      return memoryStore;
    }
  } catch {
    // Corrupted or unreadable file -> start clean
  }
  memoryStore = { sessions: {}, events: [] };
  return memoryStore;
}

function persistStoreNow(): void {
  if (!memoryStore) return;
  const filePath = getStorePath();
  const tmpPath = `${filePath}.tmp`;
  try {
    fs.writeFileSync(tmpPath, JSON.stringify(memoryStore), "utf8");
    fs.renameSync(tmpPath, filePath);
  } catch {
    // Ignore write failures if filesystem is read-only (e.g. serverless)
  }
}

function schedulePersist(): void {
  if (flushPending) return;
  flushPending = true;
  setTimeout(() => {
    flushPending = false;
    persistStoreNow();
  }, 500);
}

export function getLocalSession(sessionId: string): StoredSession | null {
  const store = loadStore();
  return store.sessions[sessionId] || null;
}

export function saveLocalAnalyticsBatch(
  session: StoredSession,
  events: Omit<StoredEvent, "id">[],
): void {
  const store = loadStore();
  store.sessions[session.id] = session;

  // Cap sessions by most recent started_at
  const sessionIds = Object.keys(store.sessions);
  if (sessionIds.length > MAX_SESSIONS) {
    const sorted = sessionIds.sort(
      (a, b) =>
        new Date(store.sessions[b].started_at).getTime() -
        new Date(store.sessions[a].started_at).getTime(),
    );
    const toDrop = new Set(sorted.slice(MAX_SESSIONS));
    for (const id of toDrop) delete store.sessions[id];
  }

  for (const ev of events) {
    store.events.push({
      ...ev,
      id: `ev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    });
  }

  if (store.events.length > MAX_EVENTS) {
    store.events = store.events.slice(store.events.length - MAX_EVENTS);
  }

  schedulePersist();
}

export function queryLocalAnalytics(params: {
  fromIso: string;
  prevFromIso: string;
  prevToIso: string;
  sourceFilter: string;
  deviceFilter: string;
}): {
  sessions: StoredSession[];
  prevSessions: StoredSession[];
  events: StoredEvent[];
} {
  const store = loadStore();
  const fromTs = new Date(params.fromIso).getTime();
  const prevFromTs = new Date(params.prevFromIso).getTime();
  const prevToTs = new Date(params.prevToIso).getTime();

  const allSessions = Object.values(store.sessions);

  const sessions = allSessions
    .filter((s) => {
      const ts = new Date(s.started_at).getTime();
      if (ts < fromTs) return false;
      if (params.sourceFilter !== "all" && s.traffic_source !== params.sourceFilter) return false;
      if (params.deviceFilter !== "all" && s.device_type !== params.deviceFilter) return false;
      return true;
    })
    .sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime());

  const prevSessions = allSessions.filter((s) => {
    const ts = new Date(s.started_at).getTime();
    return ts >= prevFromTs && ts < prevToTs;
  });

  const sessionIdSet = new Set(sessions.map((s) => s.id));
  const events = store.events
    .filter((e) => sessionIdSet.has(e.session_id) && new Date(e.created_at).getTime() >= fromTs)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  return { sessions, prevSessions, events };
}
