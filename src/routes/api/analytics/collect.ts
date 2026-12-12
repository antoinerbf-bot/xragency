import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getSupabaseServer } from "@/lib/saas/supabase";
import { getLocalSession, saveLocalAnalyticsBatch, type StoredSession } from "@/lib/analytics/localStore";

const BOT_UA_REGEX =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|lighthouse|headlesschrome|puppeteer|playwright|curl|wget|python-requests|go-http-client|uptime/i;

const eventSchema = z.object({
  event_type: z.string().min(1).max(60),
  event_name: z.string().min(1).max(160),
  path: z.string().min(1).max(300).default("/"),
  section: z.string().max(120).optional().nullable(),
  element_text: z.string().max(240).optional().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  scroll_depth: z.number().int().min(0).max(100).optional().nullable(),
  time_on_page_sec: z.number().int().min(0).max(86400).optional().nullable(),
  timestamp: z.string().optional(),
});

const payloadSchema = z.object({
  session_id: z.string().min(4).max(120),
  visitor_id: z.string().min(4).max(120),
  is_returning: z.boolean().optional(),
  referrer: z.string().max(600).optional().nullable(),
  utm_source: z.string().max(120).optional().nullable(),
  utm_medium: z.string().max(120).optional().nullable(),
  utm_campaign: z.string().max(160).optional().nullable(),
  utm_content: z.string().max(160).optional().nullable(),
  utm_term: z.string().max(160).optional().nullable(),
  gclid: z.string().max(160).optional().nullable(),
  fbclid: z.string().max(160).optional().nullable(),
  language: z.string().max(20).optional().nullable(),
  screen_width: z.number().int().min(0).max(10000).optional().nullable(),
  screen_height: z.number().int().min(0).max(10000).optional().nullable(),
  session_duration_sec: z.number().int().min(0).max(86400).optional(),
  max_scroll_depth: z.number().int().min(0).max(100).optional(),
  page_count: z.number().int().min(1).max(500).optional(),
  cart_services: z.array(z.string().max(100)).max(20).optional(),
  lead: z
    .object({
      name: z.string().max(160).optional(),
      email: z.string().max(160).optional(),
      company: z.string().max(160).optional(),
    })
    .optional(),
  events: z.array(eventSchema).min(1).max(30),
});

function parseUserAgent(ua: string): {
  device_type: "mobile" | "tablet" | "desktop";
  browser: string;
  os: string;
} {
  const lower = ua.toLowerCase();
  let device_type: "mobile" | "tablet" | "desktop" = "desktop";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    device_type = "tablet";
  } else if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) {
    device_type = "mobile";
  }

  let browser = "Autre";
  if (lower.includes("edg/")) browser = "Edge";
  else if (lower.includes("opr/") || lower.includes("opera")) browser = "Opera";
  else if (lower.includes("chrome") && !lower.includes("edg/")) browser = "Chrome";
  else if (lower.includes("safari") && !lower.includes("chrome")) browser = "Safari";
  else if (lower.includes("firefox")) browser = "Firefox";
  else if (lower.includes("instagram")) browser = "Instagram In-App";
  else if (lower.includes("fban") || lower.includes("fbav")) browser = "Facebook In-App";

  let os = "Autre";
  if (lower.includes("iphone") || lower.includes("ipad") || lower.includes("ios")) os = "iOS";
  else if (lower.includes("android")) os = "Android";
  else if (lower.includes("mac os") || lower.includes("macintosh")) os = "macOS";
  else if (lower.includes("windows")) os = "Windows";
  else if (lower.includes("linux")) os = "Linux";

  return { device_type, browser, os };
}

function extractDomain(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

function classifyTrafficSource(params: {
  referrerDomain: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  gclid?: string | null;
  fbclid?: string | null;
}): string {
  const utmS = (params.utmSource || "").toLowerCase();
  const utmM = (params.utmMedium || "").toLowerCase();
  const ref = (params.referrerDomain || "").toLowerCase();

  if (params.gclid || (utmS.includes("google") && (utmM.includes("cpc") || utmM.includes("ppc") || utmM.includes("ads")))) {
    return "Google Ads";
  }
  if (params.fbclid || ((utmS.includes("meta") || utmS.includes("facebook") || utmS.includes("instagram")) && (utmM.includes("paid") || utmM.includes("cpc") || utmM.includes("ads")))) {
    return "Meta Ads";
  }
  if (utmS.includes("instagram") || ref.includes("instagram.com") || ref.includes("l.instagram.com")) {
    return "Instagram";
  }
  if (utmS.includes("linkedin") || ref.includes("linkedin.com") || ref.includes("lnkd.in")) {
    return "LinkedIn";
  }
  if (utmS.includes("tiktok") || ref.includes("tiktok.com")) {
    return "TikTok";
  }
  if (utmS.includes("facebook") || ref.includes("facebook.com") || ref.includes("fb.com")) {
    return "Facebook";
  }
  if (utmS.includes("youtube") || ref.includes("youtube.com") || ref.includes("youtu.be")) {
    return "YouTube";
  }
  if (utmS.includes("whatsapp") || ref.includes("whatsapp.com")) {
    return "WhatsApp";
  }
  if (utmM === "email" || utmS.includes("newsletter") || utmS.includes("email")) {
    return "Email";
  }
  if (ref.includes("google.") || utmS === "google") {
    return "Google Organic";
  }
  if (ref.includes("bing.") || ref.includes("duckduckgo.") || ref.includes("yahoo.") || ref.includes("ecosia.")) {
    return "SEO (Autres)";
  }
  if (ref.includes("chatgpt.com") || ref.includes("perplexity.ai") || ref.includes("claude.ai")) {
    return "IA (ChatGPT/Perplexity)";
  }
  if (utmS) {
    return utmS.charAt(0).toUpperCase() + utmS.slice(1);
  }
  if (ref && !ref.includes("xragencyai.com") && !ref.includes("localhost")) {
    return `Referral (${ref})`;
  }
  return "Direct";
}

const CONVERSION_MAP: Record<string, string> = {
  whatsapp_click: "whatsapp",
  cart_whatsapp: "cart_whatsapp",
  contact_form_submit: "contact_form",
  form_submit: "contact_form",
  phone_click: "phone_call",
  diagnostic_pdf: "diagnostic_pdf",
  email_click: "email",
};

interface IpGeoInfo {
  country: string | null;
  city: string | null;
  region: string | null;
  postal: string | null;
  isp: string | null;
  timezone: string | null;
  cachedAt: number;
}

async function resolveIpGeo(ip: string): Promise<Omit<IpGeoInfo, "cachedAt"> | null> {
  if (
    !ip ||
    ip === "unknown" ||
    ip === "127.0.0.1" ||
    ip === "::1" ||
    ip.startsWith("10.") ||
    ip.startsWith("192.168.") ||
    ip.startsWith("172.16.")
  ) {
    return null;
  }
  const cacheMap =
    ((globalThis as Record<string, unknown>).__xrIpGeoCache as Record<string, IpGeoInfo> | undefined) ||
    ((globalThis as Record<string, unknown>).__xrIpGeoCache = {} as Record<string, IpGeoInfo>);

  const cached = cacheMap[ip];
  if (cached && Date.now() - cached.cachedAt < 24 * 3600_000) {
    return {
      country: cached.country,
      city: cached.city,
      region: cached.region,
      postal: cached.postal,
      isp: cached.isp,
      timezone: cached.timezone,
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const j = (await res.json()) as Record<string, any>;
    if (j.success === false) return null;
    const info: IpGeoInfo = {
      country: typeof j.country === "string" ? j.country : typeof j.country_code === "string" ? j.country_code : null,
      city: typeof j.city === "string" ? j.city : null,
      region: typeof j.region === "string" ? j.region : null,
      postal: typeof j.postal === "string" && j.postal ? j.postal : null,
      isp:
        typeof j.connection?.org === "string" && j.connection.org
          ? j.connection.org
          : typeof j.connection?.isp === "string" && j.connection.isp
            ? j.connection.isp
            : null,
      timezone: typeof j.timezone?.id === "string" ? j.timezone.id : null,
      cachedAt: Date.now(),
    };
    cacheMap[ip] = info;
    return {
      country: info.country,
      city: info.city,
      region: info.region,
      postal: info.postal,
      isp: info.isp,
      timezone: info.timezone,
    };
  } catch {
    return null;
  }
}

export const Route = createFileRoute("/api/analytics/collect")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const ua = request.headers.get("user-agent") || "";
        if (BOT_UA_REGEX.test(ua)) {
          return Response.json({ ok: true, ignored: "bot" });
        }

        // Lightweight rate limit per IP (max 240 beacons/min)
        const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
        const now = Date.now();
        const store =
          (globalThis as Record<string, unknown>).__analyticsRateLimit as Record<string, number[]> | undefined;
        const rateStore =
          store || ((globalThis as Record<string, unknown>).__analyticsRateLimit = {} as Record<string, number[]>);
        const recent = (rateStore[ip] || []).filter((t) => now - t < 60_000);
        if (recent.length >= 240) {
          return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });
        }
        recent.push(now);
        rateStore[ip] = recent;

        let rawBody: unknown;
        try {
          const text = await request.text();
          rawBody = JSON.parse(text);
        } catch {
          return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
        }

        const parsed = payloadSchema.safeParse(rawBody);
        if (!parsed.success) {
          return Response.json({ ok: false, error: "invalid_payload" }, { status: 400 });
        }

        const data = parsed.data;
        // Never track internal CRM or SaaS dashboard routes
        const publicEvents = data.events.filter(
          (ev) => !ev.path.startsWith("/crm") && !ev.path.startsWith("/dashboard"),
        );
        if (publicEvents.length === 0) {
          return Response.json({ ok: true, ignored: "internal_route" });
        }

        try {
          const { device_type, browser, os } = parseUserAgent(ua);
          const referrerDomain = extractDomain(data.referrer);
          const trafficSource = classifyTrafficSource({
            referrerDomain,
            utmSource: data.utm_source,
            utmMedium: data.utm_medium,
            gclid: data.gclid,
            fbclid: data.fbclid,
          });

          let country = request.headers.get("x-vercel-ip-country") || request.headers.get("cf-ipcountry") || null;
          const rawCity = request.headers.get("x-vercel-ip-city");
          let city = rawCity ? decodeURIComponent(rawCity) : null;
          let region = request.headers.get("x-vercel-ip-country-region") || null;
          let postal: string | null = null;
          let isp: string | null = null;
          let timezone: string | null = null;

          let supabase: ReturnType<typeof getSupabaseServer> | null = null;
          try {
            supabase = getSupabaseServer();
          } catch {
            supabase = null;
          }

          let existingSession: Partial<StoredSession> | null = null;
          let useLocal = !supabase;

          if (supabase) {
            const { data: sbExisting, error: sbErr } = await supabase
              .from("analytics_sessions")
              .select(
                "id, started_at, entry_path, page_count, max_scroll_depth, duration_sec, converted, conversion_type, max_diagnostic_step, cart_services, rage_clicks, is_bounce, lead_name, lead_email, lead_company",
              )
              .eq("id", data.session_id)
              .maybeSingle();

            if (sbErr) {
              useLocal = true;
            } else {
              existingSession = sbExisting as Partial<StoredSession> | null;
            }
          }

          if (useLocal) {
            existingSession = getLocalSession(data.session_id);
          }

          const lastEvent = publicEvents[publicEvents.length - 1];
          const firstEvent = publicEvents[0];

          const pageviewCountInBatch = publicEvents.filter((e) => e.event_type === "pageview").length;
          const rageClicksInBatch = publicEvents.filter((e) => e.event_type === "rage_click").length;
          const maxScrollInBatch = Math.max(
            data.max_scroll_depth || 0,
            ...publicEvents.map((e) => e.scroll_depth || 0),
          );

          let conversionType: string | null = existingSession?.conversion_type || null;
          let converted = Boolean(existingSession?.converted);
          for (const ev of publicEvents) {
            if (CONVERSION_MAP[ev.event_type]) {
              converted = true;
              conversionType = CONVERSION_MAP[ev.event_type];
            }
          }

          let maxDiagStep = existingSession?.max_diagnostic_step || 0;
          for (const ev of publicEvents) {
            if (ev.event_type === "diagnostic_step") {
              const stepNum = Number(ev.metadata?.step ?? 0);
              if (stepNum > maxDiagStep) maxDiagStep = stepNum;
            }
            if (ev.event_type === "diagnostic_pdf") {
              maxDiagStep = Math.max(maxDiagStep, 7);
            }
          }

          const newPageCount = Math.max(
            data.page_count || 1,
            (existingSession?.page_count || 0) + (existingSession ? pageviewCountInBatch : Math.max(1, pageviewCountInBatch)),
          );
          const newDuration = Math.max(existingSession?.duration_sec || 0, data.session_duration_sec || 0);
          const newMaxScroll = Math.max(existingSession?.max_scroll_depth || 0, maxScrollInBatch);
          const hasEngagement =
            newPageCount > 1 ||
            newDuration >= 15 ||
            newMaxScroll >= 40 ||
            converted ||
            maxDiagStep > 0 ||
            publicEvents.some((e) =>
              ["cta_click", "cart_add", "diagnostic_step", "form_start", "whatsapp_click", "phone_click"].includes(
                e.event_type,
              ),
            );

          const mergedCartServices = Array.isArray(data.cart_services)
            ? data.cart_services
            : Array.isArray(existingSession?.cart_services)
              ? existingSession.cart_services
              : [];

          if (!existingSession?.city && !city) {
            const geo = await resolveIpGeo(ip);
            if (geo) {
              country = country || geo.country;
              city = city || geo.city;
              region = region || geo.region;
              postal = geo.postal;
              isp = geo.isp;
              timezone = geo.timezone;
            }
          }

          const nowIso = new Date().toISOString();
          const fullSession: StoredSession = {
            id: data.session_id,
            visitor_id: data.visitor_id,
            started_at: existingSession?.started_at || nowIso,
            last_seen_at: nowIso,
            duration_sec: newDuration,
            page_count: newPageCount,
            max_scroll_depth: newMaxScroll,
            entry_path: existingSession?.entry_path || firstEvent.path || "/",
            exit_path: lastEvent.path || existingSession?.entry_path || "/",
            referrer: existingSession?.referrer ?? data.referrer ?? null,
            referrer_domain: existingSession?.referrer_domain ?? referrerDomain,
            traffic_source: existingSession?.traffic_source || trafficSource,
            utm_source: existingSession?.utm_source ?? data.utm_source ?? null,
            utm_medium: existingSession?.utm_medium ?? data.utm_medium ?? null,
            utm_campaign: existingSession?.utm_campaign ?? data.utm_campaign ?? null,
            utm_content: existingSession?.utm_content ?? data.utm_content ?? null,
            utm_term: existingSession?.utm_term ?? data.utm_term ?? null,
            gclid: existingSession?.gclid ?? data.gclid ?? null,
            fbclid: existingSession?.fbclid ?? data.fbclid ?? null,
            device_type: existingSession?.device_type || device_type,
            browser: existingSession?.browser ?? browser,
            os: existingSession?.os ?? os,
            screen_width: existingSession?.screen_width ?? data.screen_width ?? null,
            screen_height: existingSession?.screen_height ?? data.screen_height ?? null,
            language: existingSession?.language ?? data.language ?? null,
            country: existingSession?.country ?? country,
            city: existingSession?.city ?? city,
            region: existingSession?.region ?? region,
            postal: existingSession?.postal ?? postal,
            isp: existingSession?.isp ?? isp,
            timezone: existingSession?.timezone ?? timezone,
            is_returning: existingSession?.is_returning ?? Boolean(data.is_returning),
            is_bounce: !hasEngagement,
            converted,
            conversion_type: conversionType,
            max_diagnostic_step: maxDiagStep,
            cart_services: mergedCartServices,
            rage_clicks: (existingSession?.rage_clicks || 0) + rageClicksInBatch,
            lead_name: data.lead?.name || existingSession?.lead_name || null,
            lead_email: data.lead?.email || existingSession?.lead_email || null,
            lead_company: data.lead?.company || existingSession?.lead_company || null,
          };

          const eventRows = publicEvents.map((ev) => ({
            session_id: data.session_id,
            visitor_id: data.visitor_id,
            event_type: ev.event_type,
            event_name: ev.event_name,
            path: ev.path,
            section: ev.section || null,
            element_text: ev.element_text || null,
            metadata: ev.metadata || {},
            scroll_depth: ev.scroll_depth ?? null,
            time_on_page_sec: ev.time_on_page_sec ?? null,
            created_at: ev.timestamp || nowIso,
          }));

          if (!useLocal && supabase) {
            const { error: sessionError } = await supabase
              .from("analytics_sessions")
              .upsert(fullSession, { onConflict: "id" });

            if (!sessionError) {
              await supabase.from("analytics_events").insert(eventRows);
              return Response.json({ ok: true, storage: "supabase", count: eventRows.length });
            }
          }

          // Zero-config persistent server-disk storage (o2switch / Node.js)
          saveLocalAnalyticsBatch(fullSession, eventRows);
          return Response.json({ ok: true, storage: "server_disk", count: eventRows.length });
        } catch {
          return Response.json({ ok: false, error: "internal_error" }, { status: 202 });
        }
      },
    },
  },
});
