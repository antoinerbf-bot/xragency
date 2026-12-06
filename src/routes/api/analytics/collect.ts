import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getSupabaseServer } from "@/lib/saas/supabase";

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
          const supabase = getSupabaseServer();
          const { device_type, browser, os } = parseUserAgent(ua);
          const referrerDomain = extractDomain(data.referrer);
          const trafficSource = classifyTrafficSource({
            referrerDomain,
            utmSource: data.utm_source,
            utmMedium: data.utm_medium,
            gclid: data.gclid,
            fbclid: data.fbclid,
          });

          const country = request.headers.get("x-vercel-ip-country") || null;
          const rawCity = request.headers.get("x-vercel-ip-city");
          const city = rawCity ? decodeURIComponent(rawCity) : null;
          const region = request.headers.get("x-vercel-ip-country-region") || null;

          // Fetch existing session if any to merge aggregates accurately
          const { data: existingSession } = await supabase
            .from("analytics_sessions")
            .select(
              "id, entry_path, page_count, max_scroll_depth, duration_sec, converted, conversion_type, max_diagnostic_step, cart_services, rage_clicks, is_bounce, lead_name, lead_email, lead_company",
            )
            .eq("id", data.session_id)
            .maybeSingle();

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

          const sessionRow = {
            id: data.session_id,
            visitor_id: data.visitor_id,
            last_seen_at: new Date().toISOString(),
            duration_sec: newDuration,
            page_count: newPageCount,
            max_scroll_depth: newMaxScroll,
            entry_path: existingSession?.entry_path || firstEvent.path || "/",
            exit_path: lastEvent.path || existingSession?.entry_path || "/",
            ...(existingSession
              ? {}
              : {
                  started_at: new Date().toISOString(),
                  referrer: data.referrer || null,
                  referrer_domain: referrerDomain,
                  traffic_source: trafficSource,
                  utm_source: data.utm_source || null,
                  utm_medium: data.utm_medium || null,
                  utm_campaign: data.utm_campaign || null,
                  utm_content: data.utm_content || null,
                  utm_term: data.utm_term || null,
                  gclid: data.gclid || null,
                  fbclid: data.fbclid || null,
                  device_type,
                  browser,
                  os,
                  screen_width: data.screen_width || null,
                  screen_height: data.screen_height || null,
                  language: data.language || null,
                  country,
                  city,
                  region,
                  is_returning: Boolean(data.is_returning),
                }),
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

          const { error: sessionError } = await supabase
            .from("analytics_sessions")
            .upsert(sessionRow, { onConflict: "id" });

          if (sessionError) {
            // Silently fail if table isn't migrated yet so the public site is never impacted
            return Response.json({ ok: false, error: "storage_unavailable" }, { status: 202 });
          }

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
            created_at: ev.timestamp || new Date().toISOString(),
          }));

          await supabase.from("analytics_events").insert(eventRows);

          return Response.json({ ok: true, count: eventRows.length });
        } catch {
          return Response.json({ ok: false, error: "internal_error" }, { status: 202 });
        }
      },
    },
  },
});
