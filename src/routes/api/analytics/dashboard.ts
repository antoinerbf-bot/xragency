import { createFileRoute } from "@tanstack/react-router";
import { isAntoineSession } from "@/lib/crm/session";
import { getSupabaseServer } from "@/lib/saas/supabase";
import { queryLocalAnalytics } from "@/lib/analytics/localStore";

interface SessionRow {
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
  device_type: "mobile" | "tablet" | "desktop";
  browser: string | null;
  os: string | null;
  language: string | null;
  country: string | null;
  city: string | null;
  region?: string | null;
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
  cart_services: string[] | null;
  rage_clicks: number;
}

interface EventRow {
  id: string;
  session_id: string;
  visitor_id: string;
  event_type: string;
  event_name: string;
  path: string;
  section: string | null;
  element_text: string | null;
  metadata: Record<string, unknown> | null;
  scroll_depth: number | null;
  time_on_page_sec: number | null;
  created_at: string;
}

function getRangeBounds(range: string): { from: Date; prevFrom: Date; prevTo: Date; days: number } {
  const now = new Date();
  let days = 30;
  if (range === "today") days = 1;
  else if (range === "7d") days = 7;
  else if (range === "30d") days = 30;
  else if (range === "90d") days = 90;
  else if (range === "all") days = 365;

  const from = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  const prevTo = new Date(from.getTime());
  const prevFrom = new Date(from.getTime() - days * 24 * 60 * 60 * 1000);
  return { from, prevFrom, prevTo, days };
}

function pctDelta(current: number, previous: number): number | null {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

export const Route = createFileRoute("/api/analytics/dashboard")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        // 🔒 ACCÈS STRICTEMENT RÉSERVÉ À LA SESSION D'ANTOINE
        if (!isAntoineSession(request)) {
          return Response.json(
            { ok: false, error: "Accès strictement réservé à la Direction Générale (Antoine)." },
            { status: 403 },
          );
        }

        const url = new URL(request.url);
        const range = url.searchParams.get("range") || "30d";
        const sourceFilter = url.searchParams.get("source") || "all";
        const deviceFilter = url.searchParams.get("device") || "all";

        const { from, prevFrom, prevTo, days } = getRangeBounds(range);

        try {
          let sessions: SessionRow[] = [];
          let prevSessions: Pick<
            SessionRow,
            "id" | "visitor_id" | "is_bounce" | "duration_sec" | "converted" | "page_count"
          >[] = [];
          let events: EventRow[] = [];
          let usedLocalStore = false;

          let supabase: ReturnType<typeof getSupabaseServer> | null = null;
          try {
            supabase = getSupabaseServer();
          } catch {
            supabase = null;
          }

          if (supabase) {
            let sessionsQuery = supabase
              .from("analytics_sessions")
              .select("*")
              .gte("started_at", from.toISOString())
              .order("started_at", { ascending: false })
              .limit(3000);

            if (sourceFilter !== "all") {
              sessionsQuery = sessionsQuery.eq("traffic_source", sourceFilter);
            }
            if (deviceFilter !== "all") {
              sessionsQuery = sessionsQuery.eq("device_type", deviceFilter);
            }

            const { data: sessionsData, error: sessionsErr } = await sessionsQuery;

            if (sessionsErr) {
              usedLocalStore = true;
            } else {
              sessions = (sessionsData || []) as SessionRow[];

              const { data: prevSessionsData } = await supabase
                .from("analytics_sessions")
                .select("id, visitor_id, is_bounce, duration_sec, converted, page_count")
                .gte("started_at", prevFrom.toISOString())
                .lt("started_at", prevTo.toISOString())
                .limit(3000);

              prevSessions = (prevSessionsData || []) as Pick<
                SessionRow,
                "id" | "visitor_id" | "is_bounce" | "duration_sec" | "converted" | "page_count"
              >[];

              const { data: eventsData } = await supabase
                .from("analytics_events")
                .select("*")
                .gte("created_at", from.toISOString())
                .order("created_at", { ascending: true })
                .limit(10000);

              const sessionIdSet = new Set(sessions.map((s) => s.id));
              events = ((eventsData || []) as EventRow[]).filter((e) => sessionIdSet.has(e.session_id));
            }
          } else {
            usedLocalStore = true;
          }

          if (usedLocalStore) {
            const local = queryLocalAnalytics({
              fromIso: from.toISOString(),
              prevFromIso: prevFrom.toISOString(),
              prevToIso: prevTo.toISOString(),
              sourceFilter,
              deviceFilter,
            });
            sessions = local.sessions;
            prevSessions = local.prevSessions;
            events = local.events;
          }

          // ── LIVE PULSE (active in last 5 minutes) ──
          const fiveMinAgo = Date.now() - 5 * 60 * 1000;
          const liveSessions = sessions.filter((s) => new Date(s.last_seen_at).getTime() >= fiveMinAgo);
          const liveNow = {
            count: liveSessions.length,
            activePages: liveSessions.slice(0, 8).map((s) => ({
              path: s.exit_path,
              source: s.traffic_source,
              device: s.device_type,
              city: s.city || s.country || "Inconnu",
              secondsAgo: Math.max(0, Math.round((Date.now() - new Date(s.last_seen_at).getTime()) / 1000)),
            })),
          };

          // ── OVERVIEW KPIs ──
          const totalSessions = sessions.length;
          const uniqueVisitors = new Set(sessions.map((s) => s.visitor_id)).size;
          const totalPageviews = sessions.reduce((acc, s) => acc + Math.max(1, s.page_count), 0);
          const bouncedCount = sessions.filter((s) => s.is_bounce).length;
          const bounceRate = totalSessions > 0 ? Math.round((bouncedCount / totalSessions) * 100) : 0;
          const avgDurationSec =
            totalSessions > 0
              ? Math.round(sessions.reduce((acc, s) => acc + (s.duration_sec || 0), 0) / totalSessions)
              : 0;
          const avgScrollDepth =
            totalSessions > 0
              ? Math.round(sessions.reduce((acc, s) => acc + (s.max_scroll_depth || 0), 0) / totalSessions)
              : 0;
          const conversionsCount = sessions.filter((s) => s.converted).length;
          const conversionRate =
            totalSessions > 0 ? Number(((conversionsCount / totalSessions) * 100).toFixed(1)) : 0;
          const returningVisitors = sessions.filter((s) => s.is_returning).length;
          const returningRate = totalSessions > 0 ? Math.round((returningVisitors / totalSessions) * 100) : 0;
          const totalRageClicks = sessions.reduce((acc, s) => acc + (s.rage_clicks || 0), 0);

          const prevUniqueVisitors = new Set(prevSessions.map((s) => s.visitor_id)).size;
          const prevConversions = prevSessions.filter((s) => s.converted).length;
          const prevBounceRate =
            prevSessions.length > 0
              ? Math.round((prevSessions.filter((s) => s.is_bounce).length / prevSessions.length) * 100)
              : 0;

          // ── TIME SERIES (daily or hourly) ──
          const seriesMap = new Map<string, { label: string; sessions: number; visitors: Set<string>; conversions: number }>();
          const isHourly = days <= 1;
          const bucketCount = isHourly ? 24 : Math.min(days, 90);
          for (let i = bucketCount - 1; i >= 0; i--) {
            const d = new Date(Date.now() - i * (isHourly ? 3600_000 : 86400_000));
            const key = isHourly
              ? `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}T${String(d.getUTCHours()).padStart(2, "0")}`
              : d.toISOString().slice(0, 10);
            const label = isHourly
              ? `${String(d.getHours()).padStart(2, "0")}h`
              : d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
            seriesMap.set(key, { label, sessions: 0, visitors: new Set(), conversions: 0 });
          }
          for (const s of sessions) {
            const d = new Date(s.started_at);
            const key = isHourly
              ? `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}T${String(d.getUTCHours()).padStart(2, "0")}`
              : d.toISOString().slice(0, 10);
            const bucket = seriesMap.get(key);
            if (bucket) {
              bucket.sessions += 1;
              bucket.visitors.add(s.visitor_id);
              if (s.converted) bucket.conversions += 1;
            }
          }
          const timeseries = Array.from(seriesMap.values()).map((b) => ({
            label: b.label,
            sessions: b.sessions,
            visitors: b.visitors.size,
            conversions: b.conversions,
          }));

          // ── TRAFFIC SOURCES & CAMPAIGNS ──
          const sourceStats = new Map<
            string,
            { source: string; sessions: number; bounces: number; durationSum: number; conversions: number }
          >();
          const campaignStats = new Map<string, { campaign: string; source: string; medium: string; sessions: number; conversions: number }>();

          for (const s of sessions) {
            const src = s.traffic_source || "Direct";
            const cur = sourceStats.get(src) || {
              source: src,
              sessions: 0,
              bounces: 0,
              durationSum: 0,
              conversions: 0,
            };
            cur.sessions += 1;
            if (s.is_bounce) cur.bounces += 1;
            cur.durationSum += s.duration_sec || 0;
            if (s.converted) cur.conversions += 1;
            sourceStats.set(src, cur);

            if (s.utm_campaign) {
              const key = `${s.utm_campaign}__${s.utm_source || src}`;
              const c = campaignStats.get(key) || {
                campaign: s.utm_campaign,
                source: s.utm_source || src,
                medium: s.utm_medium || "-",
                sessions: 0,
                conversions: 0,
              };
              c.sessions += 1;
              if (s.converted) c.conversions += 1;
              campaignStats.set(key, c);
            }
          }

          const sources = Array.from(sourceStats.values())
            .map((x) => ({
              source: x.source,
              sessions: x.sessions,
              share: totalSessions > 0 ? Math.round((x.sessions / totalSessions) * 100) : 0,
              bounceRate: x.sessions > 0 ? Math.round((x.bounces / x.sessions) * 100) : 0,
              avgDurationSec: x.sessions > 0 ? Math.round(x.durationSum / x.sessions) : 0,
              conversions: x.conversions,
              conversionRate: x.sessions > 0 ? Number(((x.conversions / x.sessions) * 100).toFixed(1)) : 0,
            }))
            .sort((a, b) => b.sessions - a.sessions);

          const campaigns = Array.from(campaignStats.values())
            .map((c) => ({
              ...c,
              conversionRate: c.sessions > 0 ? Number(((c.conversions / c.sessions) * 100).toFixed(1)) : 0,
            }))
            .sort((a, b) => b.sessions - a.sessions)
            .slice(0, 15);

          // ── PAGES & EXIT / DROP-OFF ANALYSIS ──
          const pageMap = new Map<
            string,
            {
              path: string;
              views: number;
              sessions: Set<string>;
              entries: number;
              exits: number;
              scrollSum: number;
              scrollCount: number;
              timeSum: number;
              timeCount: number;
              conversions: number;
              rageClicks: number;
            }
          >();

          const getOrInitPage = (p: string) => {
            const clean = p || "/";
            let row = pageMap.get(clean);
            if (!row) {
              row = {
                path: clean,
                views: 0,
                sessions: new Set(),
                entries: 0,
                exits: 0,
                scrollSum: 0,
                scrollCount: 0,
                timeSum: 0,
                timeCount: 0,
                conversions: 0,
                rageClicks: 0,
              };
              pageMap.set(clean, row);
            }
            return row;
          };

          for (const s of sessions) {
            const entry = getOrInitPage(s.entry_path);
            entry.entries += 1;
            entry.sessions.add(s.id);
            const exit = getOrInitPage(s.exit_path);
            exit.exits += 1;
            exit.sessions.add(s.id);
          }

          // Group events per session for flows and page metrics
          const eventsBySession = new Map<string, EventRow[]>();
          for (const ev of events) {
            const list = eventsBySession.get(ev.session_id) || [];
            list.push(ev);
            eventsBySession.set(ev.session_id, list);

            const pg = getOrInitPage(ev.path);
            pg.sessions.add(ev.session_id);
            if (ev.event_type === "pageview") {
              pg.views += 1;
            }
            if (typeof ev.scroll_depth === "number" && ev.scroll_depth > 0) {
              pg.scrollSum += ev.scroll_depth;
              pg.scrollCount += 1;
            }
            if (typeof ev.time_on_page_sec === "number" && ev.time_on_page_sec > 0) {
              pg.timeSum += ev.time_on_page_sec;
              pg.timeCount += 1;
            }
            if (
              ["whatsapp_click", "cart_whatsapp", "form_submit", "phone_click", "diagnostic_pdf"].includes(
                ev.event_type,
              )
            ) {
              pg.conversions += 1;
            }
            if (ev.event_type === "rage_click") {
              pg.rageClicks += 1;
            }
          }

          const pages = Array.from(pageMap.values())
            .map((p) => {
              const uniqueSess = Math.max(p.sessions.size, 1);
              return {
                path: p.path,
                views: Math.max(p.views, p.entries),
                uniqueSessions: p.sessions.size,
                entries: p.entries,
                exits: p.exits,
                exitRate: Math.round((p.exits / uniqueSess) * 100),
                avgScroll: p.scrollCount > 0 ? Math.round(p.scrollSum / p.scrollCount) : 0,
                avgTimeSec: p.timeCount > 0 ? Math.round(p.timeSum / p.timeCount) : 0,
                conversions: p.conversions,
                rageClicks: p.rageClicks,
              };
            })
            .sort((a, b) => b.views - a.views)
            .slice(0, 20);

          // ── PAGE-TO-PAGE TRANSITIONS (Parcours les plus fréquents) ──
          const flowCounts = new Map<string, { from: string; to: string; count: number }>();
          for (const [, evList] of eventsBySession) {
            const pageviews = evList.filter((e) => e.event_type === "pageview").map((e) => e.path);
            for (let i = 0; i < pageviews.length - 1; i++) {
              const fromP = pageviews[i];
              const toP = pageviews[i + 1];
              if (fromP === toP) continue;
              const k = `${fromP} -> ${toP}`;
              const cur = flowCounts.get(k) || { from: fromP, to: toP, count: 0 };
              cur.count += 1;
              flowCounts.set(k, cur);
            }
          }
          const topFlows = Array.from(flowCounts.values())
            .sort((a, b) => b.count - a.count)
            .slice(0, 12);

          // ── CONVERSION FUNNELS ──
          const engagedSessions = sessions.filter((s) => !s.is_bounce).length;
          const serviceInterestSessions = sessions.filter((s) => {
            const evs = eventsBySession.get(s.id) || [];
            return (
              s.entry_path.startsWith("/services") ||
              evs.some(
                (e) =>
                  e.path.startsWith("/services") ||
                  e.section === "services" ||
                  e.section === "quote" ||
                  e.event_type === "cart_add" ||
                  e.event_type === "diagnostic_step",
              )
            );
          }).length;
          const highIntentSessions = sessions.filter((s) => {
            const evs = eventsBySession.get(s.id) || [];
            return (
              s.max_diagnostic_step >= 1 ||
              (Array.isArray(s.cart_services) && s.cart_services.length > 0) ||
              s.converted ||
              evs.some((e) => ["form_start", "cart_add", "diagnostic_step", "cart_open"].includes(e.event_type))
            );
          }).length;

          const mainFunnel = [
            { step: "1. Arrivée sur le site", count: totalSessions, rate: 100 },
            {
              step: "2. Visiteurs engagés (scroll / >15s)",
              count: engagedSessions,
              rate: totalSessions > 0 ? Math.round((engagedSessions / totalSessions) * 100) : 0,
            },
            {
              step: "3. Intérêt Offres & Services",
              count: serviceInterestSessions,
              rate: totalSessions > 0 ? Math.round((serviceInterestSessions / totalSessions) * 100) : 0,
            },
            {
              step: "4. Intention forte (Diagnostic / Panier / Form)",
              count: highIntentSessions,
              rate: totalSessions > 0 ? Math.round((highIntentSessions / totalSessions) * 100) : 0,
            },
            {
              step: "5. Conversion (WhatsApp / Appel / Devis)",
              count: conversionsCount,
              rate: totalSessions > 0 ? Math.round((conversionsCount / totalSessions) * 100) : 0,
            },
          ];

          // Diagnostic 6-step Funnel
          const diagLabels = [
            "Étape 1 · Secteur d'activité",
            "Étape 2 · Objectif principal",
            "Étape 3 · Situation actuelle",
            "Étape 4 · Budget envisagé",
            "Étape 5 · Sélection services",
            "Étape 6 · Coordonnées",
            "Proposition Finale / PDF",
          ];
          const diagStarts = sessions.filter((s) => s.max_diagnostic_step >= 1).length;
          const diagnosticFunnel = diagLabels.map((label, idx) => {
            const stepNum = idx + 1;
            const count = sessions.filter((s) => s.max_diagnostic_step >= stepNum).length;
            return {
              step: label,
              stepNumber: stepNum,
              count,
              rate: diagStarts > 0 ? Math.round((count / diagStarts) * 100) : 0,
            };
          });

          // ── TOP CTAs, CONVERSIONS BY CHANNEL, SERVICES ADDED ──
          const ctaCounts = new Map<string, { label: string; type: string; clicks: number }>();
          const channelCounts = new Map<string, number>();
          const serviceCartCounts = new Map<string, number>();
          const sectionCounts = new Map<string, Set<string>>();

          for (const ev of events) {
            if (
              ["whatsapp_click", "phone_click", "email_click", "cta_click", "cart_whatsapp", "diagnostic_pdf", "form_submit"].includes(
                ev.event_type,
              )
            ) {
              const label = (ev.element_text || ev.event_name || ev.event_type).slice(0, 60);
              const k = `${ev.event_type}::${label}`;
              const cur = ctaCounts.get(k) || { label, type: ev.event_type, clicks: 0 };
              cur.clicks += 1;
              ctaCounts.set(k, cur);
            }
            if (ev.event_type === "section_view" && ev.section) {
              const set = sectionCounts.get(ev.section) || new Set();
              set.add(ev.session_id);
              sectionCounts.set(ev.section, set);
            }
            if (ev.event_type === "cart_add") {
              const svc = String(ev.metadata?.serviceName || ev.element_text || "Service");
              serviceCartCounts.set(svc, (serviceCartCounts.get(svc) || 0) + 1);
            }
          }

          for (const s of sessions) {
            if (s.converted && s.conversion_type) {
              channelCounts.set(s.conversion_type, (channelCounts.get(s.conversion_type) || 0) + 1);
            }
          }

          const topCtas = Array.from(ctaCounts.values())
            .sort((a, b) => b.clicks - a.clicks)
            .slice(0, 12);

          const conversionChannels = Array.from(channelCounts.entries())
            .map(([channel, count]) => ({ channel, count }))
            .sort((a, b) => b.count - a.count);

          const popularServices = Array.from(serviceCartCounts.entries())
            .map(([service, count]) => ({ service, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);

          const homeSessionsCount = Math.max(
            sessions.filter((s) => s.entry_path === "/" || (eventsBySession.get(s.id) || []).some((e) => e.path === "/")).length,
            1,
          );
          const sectionOrder = ["hero", "services", "audit", "quote", "faq", "contact"];
          const sectionReach = Array.from(sectionCounts.entries())
            .map(([section, set]) => ({
              section,
              sessions: set.size,
              reachRate: Math.min(100, Math.round((set.size / homeSessionsCount) * 100)),
            }))
            .sort((a, b) => {
              const ia = sectionOrder.indexOf(a.section);
              const ib = sectionOrder.indexOf(b.section);
              if (ia !== -1 && ib !== -1) return ia - ib;
              return b.sessions - a.sessions;
            })
            .slice(0, 10);

          // ── AUDIENCE BREAKDOWNS ──
          const countBy = (getter: (s: SessionRow) => string) => {
            const m = new Map<string, { name: string; sessions: number; conversions: number }>();
            for (const s of sessions) {
              const k = getter(s) || "Inconnu";
              const cur = m.get(k) || { name: k, sessions: 0, conversions: 0 };
              cur.sessions += 1;
              if (s.converted) cur.conversions += 1;
              m.set(k, cur);
            }
            return Array.from(m.values())
              .map((v) => ({
                ...v,
                share: totalSessions > 0 ? Math.round((v.sessions / totalSessions) * 100) : 0,
              }))
              .sort((a, b) => b.sessions - a.sessions);
          };

          const devices = countBy((s) => s.device_type);
          const countries = countBy((s) => s.country || "Non détecté").slice(0, 12);
          const cities = countBy((s) => (s.city ? `${s.city}${s.country ? ` (${s.country})` : ""}` : "Non détectée")).slice(0, 12);
          const languages = countBy((s) => (s.language || "fr").slice(0, 2).toUpperCase()).slice(0, 8);
          const browsers = countBy((s) => s.browser || "Autre").slice(0, 8);

          // ── SECTION DWELL TIME & HESITATION SIGNALS ──
          const dwellAcc = new Map<string, { section: string; totalSec: number; views: number; sessions: Set<string> }>();
          const hesitationAcc = new Map<
            string,
            { key: string; type: string; label: string; section: string | null; count: number; totalSec: number }
          >();
          let totalHoverHesitations = 0;
          let totalScrollBacks = 0;
          let totalFormAbandons = 0;
          let totalExitIntents = 0;

          for (const ev of events) {
            if (ev.event_type === "section_dwell") {
              const sec = ev.section || ev.event_name.replace(/^Temps\s+#?/i, "").trim() || "page";
              const dwellSec = Number(ev.metadata?.dwell_sec ?? ev.time_on_page_sec ?? 0);
              if (dwellSec > 0 && dwellSec < 3600) {
                const cur = dwellAcc.get(sec) || { section: sec, totalSec: 0, views: 0, sessions: new Set<string>() };
                cur.totalSec += dwellSec;
                cur.views += 1;
                cur.sessions.add(ev.session_id);
                dwellAcc.set(sec, cur);
              }
            } else if (
              ev.event_type === "hover_hesitation" ||
              ev.event_type === "scroll_back" ||
              ev.event_type === "form_abandon" ||
              ev.event_type === "exit_intent" ||
              ev.event_type === "rage_click"
            ) {
              if (ev.event_type === "hover_hesitation") totalHoverHesitations += 1;
              if (ev.event_type === "scroll_back") totalScrollBacks += 1;
              if (ev.event_type === "form_abandon") totalFormAbandons += 1;
              if (ev.event_type === "exit_intent") totalExitIntents += 1;
              const label = (ev.element_text || ev.event_name || ev.section || ev.path).slice(0, 90);
              const key = `${ev.event_type}::${label}`;
              const cur = hesitationAcc.get(key) || {
                key,
                type: ev.event_type,
                label,
                section: ev.section || ev.path,
                count: 0,
                totalSec: 0,
              };
              cur.count += 1;
              cur.totalSec += Number(ev.metadata?.hover_sec ?? ev.time_on_page_sec ?? 0);
              hesitationAcc.set(key, cur);
            }
          }

          const sectionDwell = Array.from(dwellAcc.values())
            .map((d) => ({
              section: d.section,
              avgSec: d.views > 0 ? Math.round(d.totalSec / d.views) : 0,
              totalSec: Math.round(d.totalSec),
              uniqueSessions: d.sessions.size,
            }))
            .sort((a, b) => b.avgSec - a.avgSec)
            .slice(0, 12);

          const hesitationSpots = Array.from(hesitationAcc.values())
            .map((h) => ({
              type: h.type,
              label: h.label,
              section: h.section,
              count: h.count,
              avgSec: h.count > 0 ? Math.round(h.totalSec / h.count) : 0,
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 14);

          const hesitations = {
            totalHoverHesitations,
            totalScrollBacks,
            totalFormAbandons,
            totalExitIntents,
            totalRageClicks,
            spots: hesitationSpots,
          };

          // ── RECENT SESSIONS JOURNEYS EXPLORER (last 50) ──
          const recentJourneys = sessions.slice(0, 50).map((s) => {
            const rawSessionEvents = eventsBySession.get(s.id) || [];
            const evs = rawSessionEvents.slice(0, 45).map((e) => ({
              type: e.event_type,
              name: e.event_name,
              path: e.path,
              section: e.section,
              elementText: e.element_text,
              scrollDepth: e.scroll_depth,
              timeOnPageSec: e.time_on_page_sec,
              at: e.created_at,
            }));

            const sessionSectionTime = new Map<string, number>();
            const sessionHesitations: string[] = [];
            for (const e of rawSessionEvents) {
              if (e.event_type === "section_dwell") {
                const sec = e.section || e.event_name;
                const secVal = Number(e.metadata?.dwell_sec ?? e.time_on_page_sec ?? 0);
                if (secVal > 0) sessionSectionTime.set(sec, (sessionSectionTime.get(sec) || 0) + secVal);
              } else if (
                e.event_type === "hover_hesitation" ||
                e.event_type === "scroll_back" ||
                e.event_type === "form_abandon" ||
                e.event_type === "exit_intent" ||
                e.event_type === "rage_click"
              ) {
                sessionHesitations.push(e.event_name);
              }
            }

            const topSections = Array.from(sessionSectionTime.entries())
              .map(([section, sec]) => ({ section, sec: Math.round(sec) }))
              .sort((a, b) => b.sec - a.sec)
              .slice(0, 4);

            const intentLevel: "hot" | "hesitating" | "curious" =
              s.converted || s.max_diagnostic_step >= 3 || (Array.isArray(s.cart_services) && s.cart_services.length > 0)
                ? "hot"
                : sessionHesitations.length > 0 || s.duration_sec >= 45 || s.max_scroll_depth >= 60
                  ? "hesitating"
                  : "curious";

            return {
              id: s.id,
              visitorId: s.visitor_id,
              startedAt: s.started_at,
              durationSec: s.duration_sec,
              pageCount: s.page_count,
              maxScrollDepth: s.max_scroll_depth,
              entryPath: s.entry_path,
              exitPath: s.exit_path,
              source: s.traffic_source,
              utmCampaign: s.utm_campaign,
              device: s.device_type,
              browser: s.browser,
              os: s.os,
              country: s.country,
              city: s.city,
              region: s.region ?? null,
              postal: s.postal ?? null,
              isp: s.isp ?? null,
              timezone: s.timezone ?? null,
              language: s.language,
              isReturning: s.is_returning,
              isBounce: s.is_bounce,
              converted: s.converted,
              conversionType: s.conversion_type,
              leadName: s.lead_name,
              leadEmail: s.lead_email,
              leadCompany: s.lead_company,
              maxDiagnosticStep: s.max_diagnostic_step,
              cartServices: Array.isArray(s.cart_services) ? s.cart_services : [],
              rageClicks: s.rage_clicks,
              intentLevel,
              topSections,
              hesitationSummary: sessionHesitations.slice(0, 5),
              events: evs,
            };
          });

          // ── COACH CONVERSION (Recommandations automatiques + Score Santé /100) ──
          const insights: {
            level: "critical" | "opportunity" | "win";
            title: string;
            detail: string;
            action: string;
          }[] = [];

          let healthScore = 72;
          if (totalSessions === 0) {
            healthScore = 100;
          } else {
            if (bounceRate > 60) {
              healthScore -= 15;
              insights.push({
                level: "critical",
                title: `Taux de rebond élevé (${bounceRate} %)`,
                detail: `Plus de ${bounceRate} % des visiteurs quittent le site sans interagir ni scroller au-delà de 40 %.`,
                action: "Clarifie la proposition de valeur dans le Hero et ajoute un bouton WhatsApp ou Diagnostic visible dès l'ouverture.",
              });
            } else if (bounceRate < 40) {
              healthScore += 10;
              insights.push({
                level: "win",
                title: `Excellent engagement initial (${100 - bounceRate} % d'engagés)`,
                detail: "Tes visiteurs explorent activement tes offres dès leur arrivée.",
                action: "Capitalise dessus en augmentant le trafic qualifié sur tes meilleures sources.",
              });
            }

            if (conversionRate >= 5) {
              healthScore += 12;
              insights.push({
                level: "win",
                title: `Taux de conversion solide (${conversionRate} %)`,
                detail: `${conversionsCount} visiteurs ont déclenché une prise de contact sur ${totalSessions} sessions.`,
                action: "Double la mise sur la source qui convertit le mieux.",
              });
            } else if (totalSessions >= 15 && conversionRate < 2.5) {
              healthScore -= 12;
              insights.push({
                level: "opportunity",
                title: `Conversion optimisable (${conversionRate} %)`,
                detail: "Les visiteurs consultent le site mais passent peu à l'action (WhatsApp / Formulaire / Appel).",
                action: "Ajoute de la preuve sociale (avis clients, études de cas chiffrées) juste au-dessus des CTA.",
              });
            }

            // Mobile vs Desktop gap
            const mobileStat = devices.find((d) => d.name === "mobile");
            const desktopStat = devices.find((d) => d.name === "desktop");
            if (mobileStat && desktopStat && mobileStat.sessions >= 10) {
              const mobConv = mobileStat.conversions / mobileStat.sessions;
              const deskConv = desktopStat.sessions > 0 ? desktopStat.conversions / desktopStat.sessions : 0;
              if (deskConv > mobConv * 1.8 && mobileStat.share >= 40) {
                healthScore -= 8;
                insights.push({
                  level: "critical",
                  title: "Décrochage sur Mobile détecté",
                  detail: `${mobileStat.share} % de ton trafic est mobile, mais il convertit nettement moins bien que le Desktop.`,
                  action: "Vérifie la lisibilité du Diagnostic et place une barre CTA WhatsApp sticky en bas d'écran sur mobile.",
                });
              }
            }

            // Biggest exit page
            const leakyPage = pages.find((p) => p.uniqueSessions >= 5 && p.exitRate >= 65 && p.conversions === 0);
            if (leakyPage) {
              healthScore -= 6;
              insights.push({
                level: "opportunity",
                title: `Point de fuite sur ${leakyPage.path}`,
                detail: `${leakyPage.exitRate} % des visiteurs quittent le site depuis cette page sans convertir (scroll moyen ${leakyPage.avgScroll} %).`,
                action: "Ajoute un appel à l'action intermédiaire ou un rappel du Diagnostic gratuit au milieu de cette page.",
              });
            }

            // Diagnostic drop-off step
            if (diagStarts >= 5) {
              let worstDrop = 0;
              let worstIdx = -1;
              for (let i = 0; i < diagnosticFunnel.length - 1; i++) {
                const drop = diagnosticFunnel[i].count - diagnosticFunnel[i + 1].count;
                if (drop > worstDrop) {
                  worstDrop = drop;
                  worstIdx = i;
                }
              }
              if (worstIdx >= 0 && worstDrop > 0) {
                insights.push({
                  level: "opportunity",
                  title: `Abandon dans le Diagnostic (${diagnosticFunnel[worstIdx].step})`,
                  detail: `${worstDrop} visiteurs s'arrêtent entre "${diagnosticFunnel[worstIdx].step}" et l'étape suivante.`,
                  action: "Raccourcis les choix ou rends cette étape facultative pour fluidifier la fin du tunnel.",
                });
              }
            }

            if (totalRageClicks >= 3) {
              healthScore -= 5;
              insights.push({
                level: "critical",
                title: `${totalRageClicks} « Rage Clicks » détectés`,
                detail: "Des visiteurs ont cliqué frénétiquement sur des éléments qui ne répondaient pas comme attendu.",
                action: "Regarde l'explorateur de visiteurs pour identifier l'élément concerné et corriger le bug UX.",
              });
            }

            if (insights.length === 0) {
              insights.push({
                level: "win",
                title: "Tracking actif et données en cours d'accumulation",
                detail: "Plus le trafic augmente, plus les recommandations d'optimisation deviennent précises.",
                action: "Ajoute des paramètres ?utm_source=...&utm_campaign=... sur tes liens Instagram, LinkedIn et Ads.",
              });
            }
          }

          healthScore = Math.max(15, Math.min(100, healthScore));

          return Response.json({
            ok: true,
            setupRequired: false,
            range,
            generatedAt: new Date().toISOString(),
            liveNow,
            healthScore,
            overview: {
              totalSessions,
              uniqueVisitors,
              totalPageviews,
              bounceRate,
              avgDurationSec,
              avgScrollDepth,
              conversionsCount,
              conversionRate,
              returningRate,
              totalRageClicks,
              deltas: {
                sessions: pctDelta(totalSessions, prevSessions.length),
                visitors: pctDelta(uniqueVisitors, prevUniqueVisitors),
                conversions: pctDelta(conversionsCount, prevConversions),
                bounceRate: bounceRate - prevBounceRate,
              },
            },
            timeseries,
            sources,
            campaigns,
            pages,
            topFlows,
            mainFunnel,
            diagnosticFunnel,
            topCtas,
            conversionChannels,
            popularServices,
            sectionReach,
            sectionDwell,
            hesitations,
            audience: {
              devices,
              countries,
              cities,
              languages,
              browsers,
            },
            recentJourneys,
            insights,
          });
        } catch (err) {
          return Response.json(
            { ok: false, error: err instanceof Error ? err.message : "Erreur analytics" },
            { status: 500 },
          );
        }
      },
    },
  },
});
