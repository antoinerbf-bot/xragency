// ── XR AGENCY — First-Party Behavioral & Attribution Tracker ──

export interface TrackEventOptions {
  section?: string | null;
  elementText?: string | null;
  metadata?: Record<string, unknown>;
  scrollDepth?: number | null;
  timeOnPageSec?: number | null;
  cartServices?: string[];
  lead?: {
    name?: string;
    email?: string;
    company?: string;
  };
  immediate?: boolean;
}

interface QueuedEvent {
  event_type: string;
  event_name: string;
  path: string;
  section?: string | null;
  element_text?: string | null;
  metadata?: Record<string, unknown>;
  scroll_depth?: number | null;
  time_on_page_sec?: number | null;
  timestamp: string;
}

interface AttributionState {
  referrer: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  gclid: string | null;
  fbclid: string | null;
}

const VISITOR_KEY = "xr_analytics_vid";
const VISITOR_FIRST_SEEN_KEY = "xr_analytics_first_seen";
const SESSION_KEY = "xr_analytics_sid";
const SESSION_START_KEY = "xr_analytics_sstart";
const SESSION_LAST_KEY = "xr_analytics_slast";
const ATTR_KEY = "xr_analytics_attr";
const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes

let queue: QueuedEvent[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let maxScrollInSession = 0;
let pageCountInSession = 1;
let latestCartServices: string[] | undefined;
let latestLead: { name?: string; email?: string; company?: string } | undefined;

function genId(prefix: string): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
    }
  } catch {
    // fallback
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function isInternalPath(path: string): boolean {
  return path.startsWith("/crm") || path.startsWith("/dashboard");
}

function getVisitorInfo(): { visitorId: string; isReturning: boolean } {
  if (typeof window === "undefined") return { visitorId: "ssr", isReturning: false };
  try {
    let vid = localStorage.getItem(VISITOR_KEY);
    const firstSeen = localStorage.getItem(VISITOR_FIRST_SEEN_KEY);
    let isReturning = false;
    if (!vid) {
      vid = genId("v");
      localStorage.setItem(VISITOR_KEY, vid);
      localStorage.setItem(VISITOR_FIRST_SEEN_KEY, String(Date.now()));
    } else if (firstSeen && Date.now() - Number(firstSeen) > 60 * 60 * 1000) {
      isReturning = true;
    }
    return { visitorId: vid, isReturning };
  } catch {
    return { visitorId: genId("v"), isReturning: false };
  }
}

function getSessionInfo(): { sessionId: string; durationSec: number } {
  if (typeof window === "undefined") return { sessionId: "ssr", durationSec: 0 };
  try {
    const now = Date.now();
    let sid = sessionStorage.getItem(SESSION_KEY);
    let start = Number(sessionStorage.getItem(SESSION_START_KEY) || "0");
    const last = Number(sessionStorage.getItem(SESSION_LAST_KEY) || "0");

    if (!sid || !start || (last && now - last > SESSION_TTL_MS)) {
      sid = genId("s");
      start = now;
      maxScrollInSession = 0;
      pageCountInSession = 1;
      sessionStorage.setItem(SESSION_KEY, sid);
      sessionStorage.setItem(SESSION_START_KEY, String(start));
    }
    sessionStorage.setItem(SESSION_LAST_KEY, String(now));
    return {
      sessionId: sid,
      durationSec: Math.max(0, Math.round((now - start) / 1000)),
    };
  } catch {
    return { sessionId: genId("s"), durationSec: 0 };
  }
}

function getAttribution(): AttributionState {
  if (typeof window === "undefined") {
    return {
      referrer: null,
      utm_source: null,
      utm_medium: null,
      utm_campaign: null,
      utm_content: null,
      utm_term: null,
      gclid: null,
      fbclid: null,
    };
  }
  try {
    const params = new URLSearchParams(window.location.search);
    const savedRaw = sessionStorage.getItem(ATTR_KEY);
    const saved: Partial<AttributionState> = savedRaw ? JSON.parse(savedRaw) : {};

    const currentRef =
      document.referrer && !document.referrer.includes(window.location.hostname)
        ? document.referrer
        : null;

    const attr: AttributionState = {
      referrer: saved.referrer || currentRef || null,
      utm_source: params.get("utm_source") || saved.utm_source || null,
      utm_medium: params.get("utm_medium") || saved.utm_medium || null,
      utm_campaign: params.get("utm_campaign") || saved.utm_campaign || null,
      utm_content: params.get("utm_content") || saved.utm_content || null,
      utm_term: params.get("utm_term") || saved.utm_term || null,
      gclid: params.get("gclid") || saved.gclid || null,
      fbclid: params.get("fbclid") || saved.fbclid || null,
    };

    sessionStorage.setItem(ATTR_KEY, JSON.stringify(attr));
    return attr;
  } catch {
    return {
      referrer: null,
      utm_source: null,
      utm_medium: null,
      utm_campaign: null,
      utm_content: null,
      utm_term: null,
      gclid: null,
      fbclid: null,
    };
  }
}

export function flushAnalytics(useBeacon = false): void {
  if (typeof window === "undefined" || queue.length === 0) return;

  const eventsToSend = queue.splice(0, 25);
  const { visitorId, isReturning } = getVisitorInfo();
  const { sessionId, durationSec } = getSessionInfo();
  const attr = getAttribution();

  const payload = {
    session_id: sessionId,
    visitor_id: visitorId,
    is_returning: isReturning,
    ...attr,
    language: (localStorage.getItem("xr-lang") || navigator.language || "fr").slice(0, 10),
    screen_width: window.innerWidth || null,
    screen_height: window.innerHeight || null,
    session_duration_sec: durationSec,
    max_scroll_depth: maxScrollInSession,
    page_count: pageCountInSession,
    cart_services: latestCartServices,
    lead: latestLead,
    events: eventsToSend,
  };

  const body = JSON.stringify(payload);

  try {
    if (useBeacon && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon("/api/analytics/collect", blob);
      return;
    }

    void fetch("/api/analytics/collect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {
      // Never impact UX on network error
    });
  } catch {
    // Ignore
  }
}

function scheduleFlush() {
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    flushAnalytics(false);
  }, 3500);
}

export function trackEvent(
  eventType: string,
  eventName: string,
  options: TrackEventOptions = {},
): void {
  if (typeof window === "undefined") return;
  const path = window.location.pathname || "/";
  if (isInternalPath(path)) return;

  if (typeof options.scrollDepth === "number" && options.scrollDepth > maxScrollInSession) {
    maxScrollInSession = options.scrollDepth;
  }
  if (options.cartServices) {
    latestCartServices = options.cartServices;
  }
  if (options.lead) {
    latestLead = { ...latestLead, ...options.lead };
  }
  if (eventType === "pageview") {
    pageCountInSession = Math.max(1, pageCountInSession + (queue.length > 0 ? 1 : 0));
  }

  queue.push({
    event_type: eventType,
    event_name: eventName.slice(0, 150),
    path: path.slice(0, 280),
    section: options.section || null,
    element_text: options.elementText ? options.elementText.trim().slice(0, 220) : null,
    metadata: options.metadata,
    scroll_depth: options.scrollDepth ?? null,
    time_on_page_sec: options.timeOnPageSec ?? null,
    timestamp: new Date().toISOString(),
  });

  if (options.immediate || queue.length >= 8) {
    if (flushTimer) {
      clearTimeout(flushTimer);
      flushTimer = null;
    }
    flushAnalytics(false);
  } else {
    scheduleFlush();
  }
}

// ── Helpers métier prêts à l'emploi ──

export function trackPageView(path: string): void {
  if (typeof window === "undefined" || isInternalPath(path)) return;
  pageCountInSession += 1;
  trackEvent("pageview", `Vue ${path}`, { immediate: pageCountInSession <= 2 });
}

export function trackCartAdd(
  serviceName: string,
  planName: string,
  priceEur: number,
  allServiceNames: string[],
): void {
  trackEvent("cart_add", `Ajout sélection : ${serviceName}`, {
    section: "cart",
    elementText: `${serviceName} — ${planName}`,
    metadata: { serviceName, planName, priceEur },
    cartServices: allServiceNames,
    immediate: true,
  });
}

export function trackCartRemove(serviceName: string, allServiceNames: string[]): void {
  trackEvent("cart_remove", `Retrait sélection : ${serviceName}`, {
    section: "cart",
    elementText: serviceName,
    cartServices: allServiceNames,
  });
}

export function trackCartOpen(itemCount: number): void {
  trackEvent("cart_open", "Ouverture Ma Sélection", {
    section: "cart",
    metadata: { itemCount },
  });
}

export function trackCartWhatsApp(serviceNames: string[], totalEur: number): void {
  trackEvent("cart_whatsapp", "Devis WhatsApp depuis Ma Sélection", {
    section: "cart",
    elementText: `Devis WhatsApp (${serviceNames.length} services · ${totalEur} €)`,
    metadata: { services: serviceNames, totalEur },
    cartServices: serviceNames,
    immediate: true,
  });
}

export function trackDiagnosticStep(
  stepNumber: number,
  stepLabel: string,
  metadata?: Record<string, unknown>,
): void {
  trackEvent("diagnostic_step", `Diagnostic Étape ${stepNumber} · ${stepLabel}`, {
    section: "quote",
    elementText: stepLabel,
    metadata: { step: stepNumber, ...metadata },
    immediate: stepNumber === 1 || stepNumber >= 6,
  });
}

export function trackDiagnosticPdf(
  lead: { name?: string; email?: string; company?: string },
  services: string[],
  totalEur?: number,
): void {
  trackEvent("diagnostic_pdf", "Téléchargement Devis PDF Diagnostic", {
    section: "quote",
    elementText: `Devis PDF (${services.join(", ") || "Sur mesure"})`,
    metadata: { services, totalEur },
    cartServices: services,
    lead,
    immediate: true,
  });
}

export function trackFormStart(formName: string): void {
  trackEvent("form_start", `Début formulaire : ${formName}`, {
    section: "contact",
    elementText: formName,
  });
}

export function trackFormSubmit(
  formName: string,
  lead: { name?: string; email?: string; company?: string },
  metadata?: Record<string, unknown>,
): void {
  trackEvent("form_submit", `Soumission formulaire : ${formName}`, {
    section: "contact",
    elementText: formName,
    metadata,
    lead,
    immediate: true,
  });
}
