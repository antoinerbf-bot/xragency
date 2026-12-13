import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  Flame,
  Globe,
  Laptop,
  Lightbulb,
  Lock,
  MapPin,
  MousePointerClick,
  RefreshCw,
  Search,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tablet,
  Target,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CrmThemeTokens } from "@/lib/crm/theme";

interface AnalyticsData {
  ok: boolean;
  setupRequired?: boolean;
  range: string;
  generatedAt: string;
  liveNow: {
    count: number;
    activePages: { path: string; source: string; device: string; city: string; secondsAgo: number }[];
  };
  healthScore: number;
  overview: {
    totalSessions: number;
    uniqueVisitors: number;
    totalPageviews: number;
    bounceRate: number;
    avgDurationSec: number;
    avgScrollDepth: number;
    conversionsCount: number;
    conversionRate: number;
    returningRate: number;
    totalRageClicks: number;
    deltas: {
      sessions: number | null;
      visitors: number | null;
      conversions: number | null;
      bounceRate: number;
    };
  };
  timeseries: { label: string; sessions: number; visitors: number; conversions: number }[];
  sources: {
    source: string;
    sessions: number;
    share: number;
    bounceRate: number;
    avgDurationSec: number;
    conversions: number;
    conversionRate: number;
  }[];
  campaigns: {
    campaign: string;
    source: string;
    medium: string;
    sessions: number;
    conversions: number;
    conversionRate: number;
  }[];
  pages: {
    path: string;
    views: number;
    uniqueSessions: number;
    entries: number;
    exits: number;
    exitRate: number;
    avgScroll: number;
    avgTimeSec: number;
    conversions: number;
    rageClicks: number;
  }[];
  topFlows: { from: string; to: string; count: number }[];
  mainFunnel: { step: string; count: number; rate: number }[];
  diagnosticFunnel: { step: string; stepNumber: number; count: number; rate: number }[];
  topCtas: { label: string; type: string; clicks: number }[];
  conversionChannels: { channel: string; count: number }[];
  popularServices: { service: string; count: number }[];
  sectionReach: { section: string; sessions: number; reachRate: number }[];
  sectionDwell?: { section: string; avgSec: number; totalSec: number; uniqueSessions: number }[];
  hesitations?: {
    totalHoverHesitations: number;
    totalScrollBacks: number;
    totalFormAbandons: number;
    totalExitIntents: number;
    totalRageClicks: number;
    spots: { type: string; label: string; section: string | null; count: number; avgSec: number }[];
  };
  audience: {
    devices: { name: string; sessions: number; conversions: number; share: number }[];
    countries: { name: string; sessions: number; conversions: number; share: number }[];
    cities: { name: string; sessions: number; conversions: number; share: number }[];
    languages: { name: string; sessions: number; conversions: number; share: number }[];
    browsers: { name: string; sessions: number; conversions: number; share: number }[];
  };
  recentJourneys: {
    id: string;
    visitorId: string;
    startedAt: string;
    durationSec: number;
    pageCount: number;
    maxScrollDepth: number;
    entryPath: string;
    exitPath: string;
    source: string;
    utmCampaign: string | null;
    device: "mobile" | "tablet" | "desktop";
    browser: string | null;
    os: string | null;
    country: string | null;
    city: string | null;
    region?: string | null;
    postal?: string | null;
    isp?: string | null;
    timezone?: string | null;
    language: string | null;
    isReturning: boolean;
    isBounce: boolean;
    converted: boolean;
    conversionType: string | null;
    leadName: string | null;
    leadEmail: string | null;
    leadCompany: string | null;
    maxDiagnosticStep: number;
    cartServices: string[];
    rageClicks: number;
    intentLevel?: "hot" | "hesitating" | "curious";
    topSections?: { section: string; sec: number }[];
    hesitationSummary?: string[];
    events: {
      type: string;
      name: string;
      path: string;
      section: string | null;
      elementText: string | null;
      scrollDepth: number | null;
      timeOnPageSec: number | null;
      at: string;
    }[];
  }[];
  insights: {
    level: "critical" | "opportunity" | "win";
    title: string;
    detail: string;
    action: string;
  }[];
}

const CHANNEL_LABELS: Record<string, { label: string; emoji: string; color: string }> = {
  whatsapp: { label: "WhatsApp Direct", emoji: "💬", color: "#10b981" },
  cart_whatsapp: { label: "Panier → WhatsApp", emoji: "🛍️", color: "#06b6d4" },
  contact_form: { label: "Formulaire Contact", emoji: "📩", color: "#6366f1" },
  phone_call: { label: "Appel 15 min", emoji: "📞", color: "#f59e0b" },
  diagnostic_pdf: { label: "Devis PDF Diagnostic", emoji: "📄", color: "#ec4899" },
  email: { label: "Email Direct", emoji: "✉️", color: "#8b5cf6" },
};

const PIE_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6"];

const SETUP_SQL_SNIPPET = `-- Exécuter dans Supabase > SQL Editor
-- Fichier source : supabase/migrations/20261207_analytics_schema.sql
create table if not exists public.analytics_sessions (
  id text primary key,
  visitor_id text not null,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  duration_sec int not null default 0,
  page_count int not null default 1,
  max_scroll_depth int not null default 0,
  entry_path text not null default '/',
  exit_path text not null default '/',
  referrer text,
  referrer_domain text,
  traffic_source text not null default 'Direct',
  utm_source text, utm_medium text, utm_campaign text, utm_content text, utm_term text,
  gclid text, fbclid text,
  device_type text not null default 'desktop',
  browser text, os text, screen_width int, screen_height int,
  language text, country text, city text, region text,
  is_returning boolean not null default false,
  is_bounce boolean not null default true,
  converted boolean not null default false,
  conversion_type text,
  lead_name text, lead_email text, lead_company text,
  max_diagnostic_step int not null default 0,
  cart_services jsonb not null default '[]'::jsonb,
  rage_clicks int not null default 0
);
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  session_id text not null references public.analytics_sessions(id) on delete cascade,
  visitor_id text not null,
  event_type text not null,
  event_name text not null,
  path text not null default '/',
  section text, element_text text,
  metadata jsonb not null default '{}'::jsonb,
  scroll_depth int, time_on_page_sec int,
  created_at timestamptz not null default now()
);
alter table public.analytics_sessions enable row level security;
alter table public.analytics_events enable row level security;`;

function formatDuration(sec: number): string {
  if (!sec || sec < 1) return "0s";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function getScoreBadge(score: number): { label: string; emoji: string; gradient: string } {
  if (score >= 85) return { label: "Machine à Leads", emoji: "🚀", gradient: "from-emerald-500 to-teal-500" };
  if (score >= 68) return { label: "Solide & Prometteur", emoji: "🔥", gradient: "from-indigo-500 to-violet-500" };
  if (score >= 50) return { label: "À Optimiser", emoji: "⚡", gradient: "from-amber-500 to-orange-500" };
  return { label: "Action Prioritaire", emoji: "🛠️", gradient: "from-rose-500 to-red-600" };
}

function buildDemoData(): AnalyticsData {
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - (13 - i) * 86400_000);
    const base = 32 + Math.round(Math.sin(i * 0.7) * 14 + i * 2.4);
    const conv = Math.max(1, Math.round(base * 0.085));
    return {
      label: d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
      sessions: base,
      visitors: Math.round(base * 0.82),
      conversions: conv,
    };
  });
  return {
    ok: true,
    setupRequired: false,
    range: "30d",
    generatedAt: new Date().toISOString(),
    liveNow: {
      count: 3,
      activePages: [
        { path: "/services/websites", source: "Instagram", device: "mobile", city: "Paris", secondsAgo: 12 },
        { path: "/", source: "Google Organic", device: "desktop", city: "Dubai", secondsAgo: 34 },
        { path: "/services/seo", source: "LinkedIn", device: "desktop", city: "Genève", secondsAgo: 58 },
      ],
    },
    healthScore: 81,
    overview: {
      totalSessions: 642,
      uniqueVisitors: 518,
      totalPageviews: 1840,
      bounceRate: 38,
      avgDurationSec: 134,
      avgScrollDepth: 66,
      conversionsCount: 47,
      conversionRate: 7.3,
      returningRate: 24,
      totalRageClicks: 4,
      deltas: { sessions: 28, visitors: 22, conversions: 34, bounceRate: -6 },
    },
    timeseries: days,
    sources: [
      { source: "Instagram", sessions: 215, share: 33, bounceRate: 34, avgDurationSec: 148, conversions: 19, conversionRate: 8.8 },
      { source: "Google Organic", sessions: 168, share: 26, bounceRate: 31, avgDurationSec: 162, conversions: 14, conversionRate: 8.3 },
      { source: "Direct", sessions: 112, share: 17, bounceRate: 44, avgDurationSec: 105, conversions: 6, conversionRate: 5.4 },
      { source: "LinkedIn", sessions: 89, share: 14, bounceRate: 29, avgDurationSec: 174, conversions: 6, conversionRate: 6.7 },
      { source: "Google Ads", sessions: 58, share: 9, bounceRate: 52, avgDurationSec: 88, conversions: 2, conversionRate: 3.4 },
    ],
    campaigns: [
      { campaign: "reel_luxe_paris", source: "instagram", medium: "social", sessions: 124, conversions: 12, conversionRate: 9.7 },
      { campaign: "seo_local_restos", source: "google", medium: "cpc", sessions: 58, conversions: 2, conversionRate: 3.4 },
      { campaign: "post_antoine_ia", source: "linkedin", medium: "organic", sessions: 64, conversions: 5, conversionRate: 7.8 },
    ],
    pages: [
      { path: "/", views: 790, uniqueSessions: 580, entries: 495, exits: 210, exitRate: 36, avgScroll: 68, avgTimeSec: 94, conversions: 21, rageClicks: 1 },
      { path: "/services/websites", views: 340, uniqueSessions: 260, entries: 68, exits: 92, exitRate: 35, avgScroll: 74, avgTimeSec: 118, conversions: 13, rageClicks: 0 },
      { path: "/services/seo", views: 215, uniqueSessions: 175, entries: 34, exits: 118, exitRate: 67, avgScroll: 52, avgTimeSec: 76, conversions: 4, rageClicks: 2 },
      { path: "/services/maps", views: 178, uniqueSessions: 145, entries: 22, exits: 62, exitRate: 43, avgScroll: 71, avgTimeSec: 102, conversions: 5, rageClicks: 0 },
      { path: "/work", views: 165, uniqueSessions: 138, entries: 15, exits: 54, exitRate: 39, avgScroll: 79, avgTimeSec: 125, conversions: 3, rageClicks: 0 },
      { path: "/services/crm", views: 92, uniqueSessions: 74, entries: 8, exits: 48, exitRate: 65, avgScroll: 48, avgTimeSec: 64, conversions: 1, rageClicks: 1 },
    ],
    topFlows: [
      { from: "/", to: "/services/websites", count: 164 },
      { from: "/", to: "/work", count: 98 },
      { from: "/", to: "/services/seo", count: 87 },
      { from: "/services/websites", to: "/work", count: 54 },
      { from: "/work", to: "/services/websites", count: 41 },
      { from: "/", to: "/services/maps", count: 68 },
    ],
    mainFunnel: [
      { step: "1. Arrivée sur le site", count: 642, rate: 100 },
      { step: "2. Visiteurs engagés (scroll / >15s)", count: 398, rate: 62 },
      { step: "3. Intérêt Offres & Services", count: 284, rate: 44 },
      { step: "4. Intention forte (Diagnostic / Panier / Form)", count: 126, rate: 20 },
      { step: "5. Conversion (WhatsApp / Appel / Devis)", count: 47, rate: 7 },
    ],
    diagnosticFunnel: [
      { step: "Étape 1 · Secteur d'activité", stepNumber: 1, count: 94, rate: 100 },
      { step: "Étape 2 · Objectif principal", stepNumber: 2, count: 78, rate: 83 },
      { step: "Étape 3 · Situation actuelle", stepNumber: 3, count: 61, rate: 65 },
      { step: "Étape 4 · Budget envisagé", stepNumber: 4, count: 39, rate: 41 },
      { step: "Étape 5 · Sélection services", stepNumber: 5, count: 34, rate: 36 },
      { step: "Étape 6 · Coordonnées", stepNumber: 6, count: 25, rate: 27 },
      { step: "Proposition Finale / PDF", stepNumber: 7, count: 19, rate: 20 },
    ],
    topCtas: [
      { label: "Réserver ma consultation WhatsApp", type: "whatsapp_click", clicks: 28 },
      { label: "Télécharger mon devis PDF →", type: "diagnostic_pdf", clicks: 19 },
      { label: "Envoyer ma sélection WhatsApp", type: "cart_whatsapp", clicks: 15 },
      { label: "Découvrir l'offre (Websites)", type: "cta_click", clicks: 94 },
      { label: "📞 Appel stratégique (15 min)", type: "phone_click", clicks: 11 },
    ],
    conversionChannels: [
      { channel: "whatsapp", count: 18 },
      { channel: "diagnostic_pdf", count: 12 },
      { channel: "cart_whatsapp", count: 9 },
      { channel: "contact_form", count: 5 },
      { channel: "phone_call", count: 3 },
    ],
    popularServices: [
      { service: "Création de sites web", count: 46 },
      { service: "Google Maps Top 3", count: 29 },
      { service: "SEO & Acquisition", count: 24 },
      { service: "Branding & Identité", count: 19 },
      { service: "Social Media & Vidéo", count: 15 },
    ],
    sectionReach: [
      { section: "hero", sessions: 580, reachRate: 100 },
      { section: "services", sessions: 412, reachRate: 71 },
      { section: "quote", sessions: 284, reachRate: 49 },
      { section: "faq", sessions: 162, reachRate: 28 },
      { section: "contact", sessions: 138, reachRate: 24 },
    ],
    audience: {
      devices: [
        { name: "mobile", sessions: 372, conversions: 24, share: 58 },
        { name: "desktop", sessions: 238, conversions: 21, share: 37 },
        { name: "tablet", sessions: 32, conversions: 2, share: 5 },
      ],
      countries: [
        { name: "FR", sessions: 412, conversions: 31, share: 64 },
        { name: "AE", sessions: 96, conversions: 9, share: 15 },
        { name: "CH", sessions: 64, conversions: 4, share: 10 },
        { name: "VN", sessions: 42, conversions: 2, share: 7 },
      ],
      cities: [
        { name: "Paris (FR)", sessions: 218, conversions: 18, share: 34 },
        { name: "Dubai (AE)", sessions: 92, conversions: 9, share: 14 },
        { name: "Lyon (FR)", sessions: 74, conversions: 5, share: 12 },
        { name: "Genève (CH)", sessions: 58, conversions: 4, share: 9 },
      ],
      languages: [
        { name: "FR", sessions: 496, conversions: 36, share: 77 },
        { name: "EN", sessions: 122, conversions: 10, share: 19 },
        { name: "VI", sessions: 24, conversions: 1, share: 4 },
      ],
      browsers: [
        { name: "Safari", sessions: 268, conversions: 19, share: 42 },
        { name: "Chrome", sessions: 244, conversions: 20, share: 38 },
        { name: "Instagram In-App", sessions: 86, conversions: 6, share: 13 },
      ],
    },
    recentJourneys: [
      {
        id: "demo_s1",
        visitorId: "demo_v1",
        startedAt: new Date(Date.now() - 18 * 60_000).toISOString(),
        durationSec: 214,
        pageCount: 4,
        maxScrollDepth: 92,
        entryPath: "/",
        exitPath: "/services/websites",
        source: "Instagram",
        utmCampaign: "reel_luxe_paris",
        device: "mobile",
        browser: "Safari",
        os: "iOS",
        country: "FR",
        city: "Paris",
        language: "fr",
        isReturning: true,
        isBounce: false,
        converted: true,
        conversionType: "diagnostic_pdf",
        leadName: "Julien Moreau",
        leadEmail: "julien@maison-moreau.fr",
        leadCompany: "Maison Moreau",
        maxDiagnosticStep: 7,
        cartServices: ["Création de sites web", "Google Maps Top 3"],
        rageClicks: 0,
        events: [
          { type: "pageview", name: "Vue /", path: "/", section: null, elementText: null, scrollDepth: 0, timeOnPageSec: null, at: new Date(Date.now() - 18 * 60_000).toISOString() },
          { type: "scroll", name: "Scroll 50%", path: "/", section: null, elementText: null, scrollDepth: 50, timeOnPageSec: null, at: new Date(Date.now() - 17 * 60_000).toISOString() },
          { type: "diagnostic_step", name: "Diagnostic Étape 1 · Secteur", path: "/", section: "quote", elementText: "Restaurant · café · bar", scrollDepth: 65, timeOnPageSec: null, at: new Date(Date.now() - 16 * 60_000).toISOString() },
          { type: "diagnostic_pdf", name: "Téléchargement Devis PDF Diagnostic", path: "/", section: "quote", elementText: "Devis PDF (Websites, Maps)", scrollDepth: 78, timeOnPageSec: null, at: new Date(Date.now() - 15 * 60_000).toISOString() },
          { type: "whatsapp_click", name: "Clic WhatsApp · Réserver consultation", path: "/services/websites", section: "contact", elementText: "Réserver ma consultation WhatsApp", scrollDepth: 92, timeOnPageSec: null, at: new Date(Date.now() - 14 * 60_000).toISOString() },
        ],
      },
      {
        id: "demo_s2",
        visitorId: "demo_v2",
        startedAt: new Date(Date.now() - 52 * 60_000).toISOString(),
        durationSec: 78,
        pageCount: 2,
        maxScrollDepth: 54,
        entryPath: "/",
        exitPath: "/services/seo",
        source: "Google Ads",
        utmCampaign: "seo_local_restos",
        device: "mobile",
        browser: "Chrome",
        os: "Android",
        country: "FR",
        city: "Lyon",
        language: "fr",
        isReturning: false,
        isBounce: false,
        converted: false,
        conversionType: null,
        leadName: null,
        leadEmail: null,
        leadCompany: null,
        maxDiagnosticStep: 3,
        cartServices: ["SEO & Acquisition"],
        rageClicks: 1,
        events: [
          { type: "pageview", name: "Vue /", path: "/", section: null, elementText: null, scrollDepth: 0, timeOnPageSec: null, at: new Date(Date.now() - 52 * 60_000).toISOString() },
          { type: "pageview", name: "Vue /services/seo", path: "/services/seo", section: null, elementText: null, scrollDepth: 25, timeOnPageSec: 32, at: new Date(Date.now() - 51 * 60_000).toISOString() },
          { type: "diagnostic_step", name: "Diagnostic Étape 3 · Situation", path: "/services/seo", section: "quote", elementText: "Situation", scrollDepth: 54, timeOnPageSec: null, at: new Date(Date.now() - 50 * 60_000).toISOString() },
          { type: "page_exit", name: "Fermeture /services/seo", path: "/services/seo", section: null, elementText: null, scrollDepth: 54, timeOnPageSec: 46, at: new Date(Date.now() - 49 * 60_000).toISOString() },
        ],
      },
    ],
    insights: [
      {
        level: "opportunity",
        title: "Abandon marqué à l'Étape 4 du Diagnostic (Budget)",
        detail: "36 % des visiteurs qui commencent le diagnostic décrochent au moment de choisir leur budget.",
        action: "Ajoute une option rassurante « Je ne sais pas encore / À définir ensemble » pour éviter le blocage.",
      },
      {
        level: "critical",
        title: "Point de fuite sur /services/seo (67 % de sortie)",
        detail: "Les visiteurs arrivant depuis Google Ads quittent /services/seo avant d'atteindre le bas de page.",
        action: "Ajoute un encart « Audit SEO offert en 24h sur WhatsApp » dès le milieu de la page.",
      },
      {
        level: "win",
        title: "Instagram est ton meilleur canal (8,8 % de conversion)",
        detail: "La campagne reel_luxe_paris génère les sessions les plus engagées et le plus de devis PDF.",
        action: "Duplique ce format de Reel avec un lien UTM dédié vers le Diagnostic Express.",
      },
    ],
  };
}

export function AnalyticsHub({
  theme,
  onSound,
}: {
  theme: CrmThemeTokens;
  onSound?: () => void;
}) {
  const [range, setRange] = useState<"today" | "7d" | "30d" | "90d" | "all">("30d");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [deviceFilter, setDeviceFilter] = useState<string>("all");
  const [subTab, setSubTab] = useState<"overview" | "funnels" | "journeys" | "audience">("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  // Journey explorer state
  const [journeyFilter, setJourneyFilter] = useState<"all" | "converted" | "dropped" | "mobile" | "diagnostic" | "rage">("all");
  const [journeySearch, setJourneySearch] = useState("");
  const [selectedJourneyId, setSelectedJourneyId] = useState<string | null>(null);

  // 1-click Microsoft Clarity state
  const [clarityId, setClarityId] = useState("");
  const [claritySavedId, setClaritySavedId] = useState<string | null>(null);
  const [claritySaving, setClaritySaving] = useState(false);
  const [clarityMsg, setClarityMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/analytics/clarity-config")
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { clarityId?: string | null } | null) => {
        if (j?.clarityId) {
          setClarityId(j.clarityId);
          setClaritySavedId(j.clarityId);
        }
      })
      .catch(() => {});
  }, []);

  const saveClarityId = async () => {
    setClaritySaving(true);
    setClarityMsg(null);
    try {
      const res = await fetch("/api/analytics/clarity-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clarityId: clarityId.trim() }),
      });
      const j = (await res.json()) as { ok?: boolean; clarityId?: string | null; error?: string };
      if (!res.ok || !j.ok) {
        setClarityMsg(j.error || "Erreur d'enregistrement");
      } else {
        setClaritySavedId(j.clarityId || null);
        setClarityMsg(j.clarityId ? "Actif en direct sur xragencyai.com !" : "Clarity désactivé.");
      }
    } catch {
      setClarityMsg("Erreur réseau");
    } finally {
      setClaritySaving(false);
    }
  };

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ range, source: sourceFilter, device: deviceFilter });
      const res = await fetch(`/api/analytics/dashboard?${qs.toString()}`);
      const json = (await res.json()) as AnalyticsData & { error?: string };
      if (!res.ok) {
        setError(json.error || "Impossible de charger les analytics.");
        setData(null);
      } else {
        setData(json);
      }
    } catch {
      setError("Erreur réseau lors du chargement des analytics.");
    } finally {
      setLoading(false);
    }
  }, [range, sourceFilter, deviceFilter]);

  useEffect(() => {
    void fetchAnalytics();
  }, [fetchAnalytics]);

  const activeData = useMemo<AnalyticsData | null>(() => {
    if (demoMode) return buildDemoData();
    return data;
  }, [demoMode, data]);

  const filteredJourneys = useMemo(() => {
    if (!activeData?.recentJourneys) return [];
    return activeData.recentJourneys.filter((j) => {
      if (journeyFilter === "converted" && !j.converted) return false;
      if (journeyFilter === "dropped" && j.converted) return false;
      if (journeyFilter === "mobile" && j.device !== "mobile") return false;
      if (journeyFilter === "diagnostic" && j.maxDiagnosticStep < 1) return false;
      if (journeyFilter === "rage" && j.rageClicks < 1) return false;
      if (journeySearch.trim()) {
        const q = journeySearch.toLowerCase();
        const hay = `${j.entryPath} ${j.exitPath} ${j.source} ${j.city || ""} ${j.country || ""} ${j.leadName || ""} ${j.leadEmail || ""} ${j.leadCompany || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeData, journeyFilter, journeySearch]);

  const selectedJourney = useMemo(() => {
    if (!filteredJourneys.length) return null;
    return filteredJourneys.find((j) => j.id === selectedJourneyId) || filteredJourneys[0];
  }, [filteredJourneys, selectedJourneyId]);

  const exportCsv = () => {
    if (!activeData) return;
    const rows = [
      ["Type", "Nom", "Sessions/Vues", "Taux Sortie / Rebond (%)", "Conversions", "Taux Conv (%)"],
      ...activeData.sources.map((s) => ["Source", s.source, s.sessions, s.bounceRate, s.conversions, s.conversionRate]),
      ...activeData.pages.map((p) => ["Page", p.path, p.views, p.exitRate, p.conversions, "-"]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `xragency-analytics-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onSound?.();
  };

  const copySql = () => {
    void navigator.clipboard.writeText(SETUP_SQL_SNIPPET);
    setCopiedSql(true);
    onSound?.();
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const scoreInfo = getScoreBadge(activeData?.healthScore ?? 75);

  return (
    <div className="space-y-5">
      {/* ── HERO HEADER EXCLUSIF ANTOINE ── */}
      <div className={`rounded-3xl border p-5 sm:p-6 ${theme.card}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30">
                <Lock className="w-3 h-3" /> Privé · Session Antoine uniquement
              </span>
              {activeData && !activeData.setupRequired && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  {activeData.liveNow.count} en ligne maintenant
                </span>
              )}
              {demoMode && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300 border border-fuchsia-500/30">
                  ✨ Mode Aperçu Démo
                </span>
              )}
            </div>
            <h2 className={`text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2.5 ${theme.textMain}`}>
              <BarChart3 className="w-6 h-6 text-indigo-500" />
              Radar Trafic & Parcours Clients · xragencyai.com
            </h2>
            <p className={`text-xs ${theme.textMuted}`}>
              Analyse complète en temps réel : d'où viennent tes visiteurs, ce qu'ils font, où ils décrochent et comment booster tes conversions.
            </p>
          </div>

          {/* Score Santé Conversion */}
          {activeData && !activeData.setupRequired && (
            <div className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl border ${theme.subCard}`}>
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${scoreInfo.gradient} text-white flex flex-col items-center justify-center shadow-lg`}>
                <span className="text-base font-black leading-none">{activeData.healthScore}</span>
                <span className="text-[9px] font-bold opacity-85">/100</span>
              </div>
              <div>
                <p className={`text-[10px] font-bold uppercase tracking-wider ${theme.textSoft}`}>Score Santé Site</p>
                <p className={`text-sm font-black ${theme.textMain}`}>
                  {scoreInfo.emoji} {scoreInfo.label}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── BARRE DE FILTRES & ACTIONS ── */}
        <div className="mt-5 pt-4 border-t border-dashed border-slate-300/40 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "today", label: "Aujourd'hui" },
                { id: "7d", label: "7 jours" },
                { id: "30d", label: "30 jours" },
                { id: "90d", label: "90 jours" },
                { id: "all", label: "Tout" },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setRange(p.id);
                  onSound?.();
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  range === p.id ? theme.tabActive : `${theme.tabIdle} border ${theme.border}`
                }`}
              >
                {p.label}
              </button>
            ))}

            <select
              value={deviceFilter}
              onChange={(e) => setDeviceFilter(e.target.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border outline-none ${theme.inputBg}`}
            >
              <option value="all">📱 Tous appareils</option>
              <option value="mobile">📱 Mobile</option>
              <option value="desktop">💻 Desktop</option>
              <option value="tablet">📲 Tablette</option>
            </select>

            {activeData && activeData.sources.length > 0 && (
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border outline-none ${theme.inputBg}`}
              >
                <option value="all">🌍 Toutes sources</option>
                {activeData.sources.map((s) => (
                  <option key={s.source} value={s.source}>
                    {s.source} ({s.sessions})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setDemoMode((v) => !v);
                onSound?.();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                demoMode
                  ? "bg-fuchsia-500 text-white border-fuchsia-500 shadow-md"
                  : `${theme.subCard} ${theme.textMain} hover:border-indigo-400`
              }`}
              title="Visualiser un exemple complet avec des données réalistes"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {demoMode ? "Revenir au Réel" : "Aperçu Démo"}
            </button>
            <button
              onClick={exportCsv}
              disabled={!activeData || activeData.setupRequired}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border disabled:opacity-40 ${theme.subCard} ${theme.textMain} hover:border-indigo-400`}
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
            <button
              onClick={() => {
                void fetchAnalytics();
                onSound?.();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${theme.subCard} ${theme.textMain} hover:border-indigo-400`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Actualiser
            </button>
          </div>
        </div>
      </div>

      {/* ── ERREUR OU INITIALISATION SQL SUPABASE ── */}
      {error && !demoMode && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-rose-600 dark:text-rose-300 text-xs font-bold">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => void fetchAnalytics()}
            className="px-3 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-bold"
          >
            Réessayer
          </button>
        </div>
      )}

      {activeData?.setupRequired && !demoMode && (
        <div className={`rounded-3xl border-2 border-amber-400/50 p-6 space-y-4 ${theme.card}`}>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-600 dark:text-amber-300">
                ⚡ 1 seule étape finale (30 secondes)
              </span>
              <h3 className={`text-lg font-black ${theme.textMain}`}>
                Activer les tables Analytics dans Supabase
              </h3>
              <p className={`text-xs ${theme.textMuted}`}>
                Le tracker est prêt sur tout le site et l'API est sécurisée pour ta session. Il suffit d'exécuter ce SQL une fois dans{" "}
                <strong>Supabase → SQL Editor</strong> pour démarrer la collecte en direct.
              </p>
            </div>
            <button
              onClick={copySql}
              className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-black shadow-lg hover:scale-[1.02] transition-transform"
            >
              {copiedSql ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedSql ? "SQL Copié !" : "Copier le SQL"}
            </button>
          </div>
          <pre className="p-4 rounded-2xl bg-slate-950 text-emerald-300 text-[11px] overflow-x-auto max-h-52 font-mono">
            {SETUP_SQL_SNIPPET}
          </pre>
          <div className="flex items-center gap-3">
            <button
              onClick={() => void fetchAnalytics()}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black"
            >
              ✅ J'ai exécuté le SQL — Vérifier maintenant
            </button>
            <button
              onClick={() => setDemoMode(true)}
              className={`px-4 py-2 rounded-xl border text-xs font-bold ${theme.subCard} ${theme.textMain}`}
            >
              ✨ Voir un aperçu démo en attendant
            </button>
          </div>
        </div>
      )}

      {/* ── CONTENU PRINCIPAL ANALYTICS ── */}
      {activeData && !activeData.setupRequired && (
        <>
          {/* Sous-onglets */}
          <div className={`inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl border ${theme.tabBarBg}`}>
            {(
              [
                { id: "overview", label: "🎯 Vue Globale & Coach" },
                { id: "funnels", label: "🔀 Parcours, Funnels & Blocages" },
                { id: "journeys", label: `🕵️ Explorateur Visiteurs (${activeData.recentJourneys.length})` },
                { id: "audience", label: "🌍 Pages, UTM & Audience" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setSubTab(t.id);
                  onSound?.();
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all ${
                  subTab === t.id ? theme.tabActive : theme.tabIdle
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* ════════════════════════════════════════════════════ */}
          {/* SOUS-ONGLET 1 : VUE GLOBALE & COACH CONVERSION       */}
          {/* ════════════════════════════════════════════════════ */}
          {subTab === "overview" && (
            <div className="space-y-5">
              {/* 6 KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
                {[
                  {
                    label: "Visiteurs Uniques",
                    value: activeData.overview.uniqueVisitors.toLocaleString("fr-FR"),
                    delta: activeData.overview.deltas.visitors,
                    icon: Users,
                    accent: "from-indigo-500 to-blue-600",
                    sub: `${activeData.overview.returningRate} % récurrents`,
                  },
                  {
                    label: "Sessions Totales",
                    value: activeData.overview.totalSessions.toLocaleString("fr-FR"),
                    delta: activeData.overview.deltas.sessions,
                    icon: Activity,
                    accent: "from-violet-500 to-purple-600",
                    sub: `${activeData.overview.totalPageviews} pages vues`,
                  },
                  {
                    label: "Conversions",
                    value: activeData.overview.conversionsCount.toLocaleString("fr-FR"),
                    delta: activeData.overview.deltas.conversions,
                    icon: Trophy,
                    accent: "from-emerald-500 to-teal-600",
                    sub: `Taux : ${activeData.overview.conversionRate} %`,
                  },
                  {
                    label: "Taux de Rebond",
                    value: `${activeData.overview.bounceRate} %`,
                    delta: activeData.overview.deltas.bounceRate,
                    invertDelta: true,
                    icon: Flame,
                    accent: "from-amber-500 to-orange-600",
                    sub: activeData.overview.bounceRate < 45 ? "Très bon engagement" : "À réduire",
                  },
                  {
                    label: "Durée Moyenne",
                    value: formatDuration(activeData.overview.avgDurationSec),
                    delta: null,
                    icon: Clock,
                    accent: "from-cyan-500 to-sky-600",
                    sub: "Temps moyen sur site",
                  },
                  {
                    label: "Scroll Moyen",
                    value: `${activeData.overview.avgScrollDepth} %`,
                    delta: null,
                    icon: TrendingUp,
                    accent: "from-pink-500 to-rose-600",
                    sub:
                      activeData.overview.totalRageClicks > 0
                        ? `${activeData.overview.totalRageClicks} rage clicks`
                        : "0 friction détectée",
                  },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  const isGoodDelta =
                    kpi.delta === null
                      ? true
                      : kpi.invertDelta
                        ? kpi.delta <= 0
                        : kpi.delta >= 0;
                  return (
                    <div key={kpi.label} className={`rounded-2xl border p-4 space-y-2.5 ${theme.card}`}>
                      <div className="flex items-center justify-between">
                        <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${kpi.accent} text-white flex items-center justify-center shadow-sm`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        {kpi.delta !== null && (
                          <span
                            className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-black ${
                              isGoodDelta
                                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                                : "bg-rose-500/15 text-rose-600 dark:text-rose-300"
                            }`}
                          >
                            {kpi.delta >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                            {Math.abs(kpi.delta)}
                            {kpi.invertDelta ? " pts" : "%"}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className={`text-[10px] font-bold uppercase tracking-wider ${theme.textSoft}`}>{kpi.label}</p>
                        <p className={`text-2xl font-black tracking-tight ${theme.textMain}`}>{kpi.value}</p>
                        <p className={`text-[11px] mt-0.5 ${theme.textMuted}`}>{kpi.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Courbe Trafic & Conversions + Live Pulse */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                <div className={`xl:col-span-2 rounded-3xl border p-5 ${theme.card}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className={`text-sm font-black ${theme.textMain}`}>📈 Évolution Trafic & Conversions</h3>
                      <p className={`text-[11px] ${theme.textMuted}`}>Sessions, visiteurs uniques et prises de contact sur la période</p>
                    </div>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={activeData.timeseries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                        <defs>
                          <linearGradient id="gradSessions" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="gradConv" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.45} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke={theme.isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)"} />
                        <XAxis dataKey="label" tick={{ fontSize: 10, fill: theme.isDark ? "#cbd5e1" : "#64748b" }} />
                        <YAxis tick={{ fontSize: 10, fill: theme.isDark ? "#cbd5e1" : "#64748b" }} />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "14px",
                            border: "1px solid rgba(99,102,241,0.25)",
                            backgroundColor: theme.isDark ? "#171336" : "#ffffff",
                            fontSize: "12px",
                          }}
                        />
                        <Area type="monotone" dataKey="sessions" name="Sessions" stroke="#6366f1" strokeWidth={2.5} fill="url(#gradSessions)" />
                        <Area type="monotone" dataKey="visitors" name="Visiteurs" stroke="#8b5cf6" strokeWidth={2} fillOpacity={0} strokeDasharray="4 4" />
                        <Area type="monotone" dataKey="conversions" name="Conversions" stroke="#10b981" strokeWidth={2.5} fill="url(#gradConv)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Live Now + Canaux de Conversion */}
                <div className="space-y-4">
                  <div className={`rounded-3xl border p-5 ${theme.card}`}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className={`text-sm font-black flex items-center gap-2 ${theme.textMain}`}>
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                        En Direct (5 dernières min)
                      </h3>
                      <span className="text-lg font-black text-emerald-500">{activeData.liveNow.count}</span>
                    </div>
                    {activeData.liveNow.activePages.length === 0 ? (
                      <p className={`text-xs ${theme.textMuted}`}>Aucun visiteur actif à cette seconde.</p>
                    ) : (
                      <div className="space-y-2">
                        {activeData.liveNow.activePages.map((p, i) => (
                          <div key={i} className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${theme.subCard}`}>
                            <div className="min-w-0">
                              <p className={`font-bold truncate ${theme.textMain}`}>{p.path}</p>
                              <p className={`text-[10px] ${theme.textMuted}`}>
                                {p.source} · {p.city} · {p.device}
                              </p>
                            </div>
                            <span className="text-[10px] font-mono text-emerald-500 shrink-0">il y a {p.secondsAgo}s</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className={`rounded-3xl border p-5 ${theme.card}`}>
                    <h3 className={`text-sm font-black mb-3 ${theme.textMain}`}>🏆 Conversions par Canal</h3>
                    {activeData.conversionChannels.length === 0 ? (
                      <p className={`text-xs ${theme.textMuted}`}>Aucune conversion enregistrée sur cette période.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {activeData.conversionChannels.map((c) => {
                          const meta = CHANNEL_LABELS[c.channel] || { label: c.channel, emoji: "✨", color: "#6366f1" };
                          const pct =
                            activeData.overview.conversionsCount > 0
                              ? Math.round((c.count / activeData.overview.conversionsCount) * 100)
                              : 0;
                          return (
                            <div key={c.channel} className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className={`font-bold ${theme.textMain}`}>
                                  {meta.emoji} {meta.label}
                                </span>
                                <span className={`font-black ${theme.textMain}`}>
                                  {c.count} <span className={`font-normal ${theme.textSoft}`}>({pct}%)</span>
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-slate-200/60 dark:bg-white/10 overflow-hidden">
                                <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: meta.color }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Coach Conversion + Sources de Trafic */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {/* Coach Conversion */}
                <div className={`rounded-3xl border p-5 space-y-3 ${theme.card}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className={`text-sm font-black flex items-center gap-2 ${theme.textMain}`}>
                        <Lightbulb className="w-4 h-4 text-amber-500" />
                        Coach Conversion · Plan d'Amélioration
                      </h3>
                      <p className={`text-[11px] ${theme.textMuted}`}>Diagnostic automatique basé sur tes données réelles</p>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    {activeData.insights.map((ins, i) => {
                      const styles =
                        ins.level === "critical"
                          ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-200"
                          : ins.level === "opportunity"
                            ? "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200"
                            : "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200";
                      const badge =
                        ins.level === "critical" ? "🚨 Prioritaire" : ins.level === "opportunity" ? "💡 Opportunité" : "🏆 Point fort";
                      return (
                        <div key={i} className={`rounded-2xl border p-3.5 space-y-1.5 ${styles}`}>
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-black">{ins.title}</p>
                            <span className="text-[10px] font-black uppercase shrink-0">{badge}</span>
                          </div>
                          <p className="text-[11px] opacity-90">{ins.detail}</p>
                          <p className="text-[11px] font-bold pt-1 border-t border-current/15">
                            👉 Action : {ins.action}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* D'où viennent tes visiteurs */}
                <div className={`rounded-3xl border p-5 space-y-3 ${theme.card}`}>
                  <div>
                    <h3 className={`text-sm font-black flex items-center gap-2 ${theme.textMain}`}>
                      <Globe className="w-4 h-4 text-indigo-500" />
                      D'où viennent tes visiteurs (Sources & ROI)
                    </h3>
                    <p className={`text-[11px] ${theme.textMuted}`}>Volume, engagement et taux de conversion par canal d'acquisition</p>
                  </div>
                  {activeData.sources.length === 0 ? (
                    <p className={`text-xs ${theme.textMuted}`}>En attente des premières sessions…</p>
                  ) : (
                    <div className="space-y-2.5">
                      {activeData.sources.map((s) => (
                        <div key={s.source} className={`rounded-2xl border p-3 space-y-1.5 ${theme.subCard}`}>
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className={`font-black ${theme.textMain}`}>{s.source}</span>
                            <div className="flex items-center gap-3">
                              <span className={theme.textMuted}>{s.sessions} sessions ({s.share}%)</span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                                {s.conversions} conv. ({s.conversionRate}%)
                              </span>
                            </div>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200/70 dark:bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                              style={{ width: `${Math.max(4, s.share)}%` }}
                            />
                          </div>
                          <div className={`flex items-center gap-4 text-[10px] ${theme.textSoft}`}>
                            <span>Rebond : {s.bounceRate}%</span>
                            <span>Durée moy. : {formatDuration(s.avgDurationSec)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════ */}
          {/* SOUS-ONGLET 2 : PARCOURS, FUNNELS & BLOCAGES         */}
          {/* ════════════════════════════════════════════════════ */}
          {subTab === "funnels" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {/* Entonnoir Global */}
                <div className={`rounded-3xl border p-5 space-y-4 ${theme.card}`}>
                  <div>
                    <h3 className={`text-sm font-black flex items-center gap-2 ${theme.textMain}`}>
                      <Target className="w-4 h-4 text-indigo-500" />
                      Entonnoir Global du Site (Où ça convertit / où ça décroche)
                    </h3>
                    <p className={`text-[11px] ${theme.textMuted}`}>De l'arrivée sur xragencyai.com jusqu'à la prise de contact</p>
                  </div>
                  <div className="space-y-3">
                    {activeData.mainFunnel.map((f, idx) => {
                      const prev = idx > 0 ? activeData.mainFunnel[idx - 1].count : f.count;
                      const drop = prev > 0 ? Math.round(((prev - f.count) / prev) * 100) : 0;
                      return (
                        <div key={f.step} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className={`font-bold ${theme.textMain}`}>{f.step}</span>
                            <div className="flex items-center gap-2">
                              {idx > 0 && drop > 0 && (
                                <span className="text-[10px] font-bold text-rose-500">-{drop}% perte</span>
                              )}
                              <span className={`font-black ${theme.textMain}`}>
                                {f.count} <span className={`font-normal ${theme.textSoft}`}>({f.rate}%)</span>
                              </span>
                            </div>
                          </div>
                          <div className="h-3.5 rounded-xl bg-slate-200/60 dark:bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 transition-all duration-500"
                              style={{ width: `${Math.max(f.count > 0 ? 4 : 0, f.rate)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Entonnoir Diagnostic 6 étapes */}
                <div className={`rounded-3xl border p-5 space-y-4 ${theme.card}`}>
                  <div>
                    <h3 className={`text-sm font-black flex items-center gap-2 ${theme.textMain}`}>
                      <Zap className="w-4 h-4 text-amber-500" />
                      Tunnel Diagnostic Stratégique (Étapes 1 → 6 + PDF)
                    </h3>
                    <p className={`text-[11px] ${theme.textMuted}`}>Identifie la question exacte où les prospects abandonnent le configurateur</p>
                  </div>
                  <div className="space-y-2.5">
                    {activeData.diagnosticFunnel.map((d, idx) => {
                      const prev = idx > 0 ? activeData.diagnosticFunnel[idx - 1].count : d.count;
                      const drop = prev > 0 ? Math.round(((prev - d.count) / prev) * 100) : 0;
                      const isHighDrop = idx > 0 && drop >= 30;
                      return (
                        <div key={d.step} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className={`font-bold ${theme.textMain}`}>{d.step}</span>
                            <div className="flex items-center gap-2">
                              {isHighDrop && (
                                <span className="px-1.5 py-0.5 rounded-md bg-rose-500/15 text-rose-500 text-[10px] font-black">
                                  ⚠️ -{drop}%
                                </span>
                              )}
                              <span className={`font-black ${theme.textMain}`}>
                                {d.count} <span className={`font-normal ${theme.textSoft}`}>({d.rate}%)</span>
                              </span>
                            </div>
                          </div>
                          <div className="h-3 rounded-lg bg-slate-200/60 dark:bg-white/10 overflow-hidden">
                            <div
                              className={`h-full rounded-lg transition-all duration-500 ${
                                isHighDrop
                                  ? "bg-gradient-to-r from-amber-500 to-rose-500"
                                  : "bg-gradient-to-r from-emerald-500 to-teal-500"
                              }`}
                              style={{ width: `${Math.max(d.count > 0 ? 4 : 0, d.rate)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Flux Page A -> Page B + Portée des sections Home */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className={`rounded-3xl border p-5 space-y-3 ${theme.card}`}>
                  <h3 className={`text-sm font-black ${theme.textMain}`}>🔀 Parcours les plus fréquents (Où vont les visiteurs)</h3>
                  {activeData.topFlows.length === 0 ? (
                    <p className={`text-xs ${theme.textMuted}`}>Pas encore assez de transitions multi-pages.</p>
                  ) : (
                    <div className="space-y-2">
                      {activeData.topFlows.map((fl, i) => (
                        <div key={i} className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl border text-xs ${theme.subCard}`}>
                          <div className="flex items-center gap-2 min-w-0 font-mono">
                            <span className={`px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-bold truncate`}>
                              {fl.from}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                            <span className={`px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 font-bold truncate`}>
                              {fl.to}
                            </span>
                          </div>
                          <span className={`font-black shrink-0 ${theme.textMain}`}>{fl.count}×</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className={`rounded-3xl border p-5 space-y-3 ${theme.card}`}>
                  <h3 className={`text-sm font-black ${theme.textMain}`}>📜 Profondeur de lecture par Section (Où ils s'arrêtent)</h3>
                  {activeData.sectionReach.length === 0 ? (
                    <p className={`text-xs ${theme.textMuted}`}>En attente de données de visibilité de sections…</p>
                  ) : (
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={activeData.sectionReach} layout="vertical" margin={{ top: 4, right: 20, left: 10, bottom: 4 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke={theme.isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)"} />
                          <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 10, fill: theme.isDark ? "#cbd5e1" : "#64748b" }} />
                          <YAxis type="category" dataKey="section" width={80} tick={{ fontSize: 11, fill: theme.isDark ? "#e2e8f0" : "#334155" }} />
                          <Tooltip formatter={(v) => [`${v}% des visiteurs`, "Portée"]} />
                          <Bar dataKey="reachRate" radius={[0, 8, 8, 0]} fill="#6366f1" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════ */}
          {/* SOUS-ONGLET 3 : EXPLORATEUR DE VISITEURS             */}
          {/* ════════════════════════════════════════════════════ */}
          {subTab === "journeys" && (
            <div className="space-y-4">
              {/* Filtres explorateur */}
              <div className={`rounded-2xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${theme.card}`}>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: "all", label: "Tous" },
                      { id: "converted", label: "✅ Convertis" },
                      { id: "dropped", label: "⚠️ Abandons" },
                      { id: "mobile", label: "📱 Mobile" },
                      { id: "diagnostic", label: "🧭 Avec Diagnostic" },
                      { id: "rage", label: "💢 Rage Clicks" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setJourneyFilter(f.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        journeyFilter === f.id ? theme.tabActive : `${theme.tabIdle} border ${theme.border}`
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border ${theme.inputBg}`}>
                  <Search className="w-3.5 h-3.5 opacity-60" />
                  <input
                    value={journeySearch}
                    onChange={(e) => setJourneySearch(e.target.value)}
                    placeholder="Filtrer par ville, source, page, lead..."
                    className="bg-transparent outline-none text-xs w-52"
                  />
                </div>
              </div>

              {/* Synthèse Comportementale : Où ils restent longtemps & Où ils hésitent */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className={`rounded-3xl border p-5 space-y-3 ${theme.card}`}>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`text-sm font-black flex items-center gap-2 ${theme.textMain}`}>
                      <Clock className="w-4 h-4 text-indigo-500" />
                      Où les visiteurs restent le plus longtemps
                    </h3>
                    <span className={`text-[10px] font-bold ${theme.textSoft}`}>Temps moyen / section</span>
                  </div>
                  {!activeData.sectionDwell || activeData.sectionDwell.length === 0 ? (
                    <p className={`text-xs ${theme.textMuted}`}>
                      Mesure active : les temps exacts par section apparaîtront dès les prochaines visites.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {activeData.sectionDwell.slice(0, 6).map((sd) => {
                        const maxAvg = Math.max(1, activeData.sectionDwell?.[0]?.avgSec || 1);
                        const pct = Math.max(8, Math.round((sd.avgSec / maxAvg) * 100));
                        return (
                          <div key={sd.section} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className={`font-bold ${theme.textMain}`}>#{sd.section}</span>
                              <span className="font-black text-indigo-500">
                                {sd.avgSec}s moy. · {sd.uniqueSessions} vis.
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-slate-200/60 dark:bg-white/10 overflow-hidden">
                              <div className="h-full rounded-full bg-indigo-500" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className={`rounded-3xl border p-5 space-y-3 ${theme.card}`}>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`text-sm font-black flex items-center gap-2 ${theme.textMain}`}>
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                      Où les visiteurs hésitent
                    </h3>
                    <div className="flex flex-wrap gap-1.5 text-[10px] font-black">
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300">
                        Survols {activeData.hesitations?.totalHoverHesitations ?? 0}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-300">
                        Relectures {activeData.hesitations?.totalScrollBacks ?? 0}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-500">
                        Abandons {activeData.hesitations?.totalFormAbandons ?? 0}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-500/15 text-slate-600 dark:text-slate-300">
                        Exit {activeData.hesitations?.totalExitIntents ?? 0}
                      </span>
                    </div>
                  </div>
                  {!activeData.hesitations || activeData.hesitations.spots.length === 0 ? (
                    <p className={`text-xs ${theme.textMuted}`}>
                      Détecteur actif : survols sans clic (&gt;2,5s), retours arrière, abandons de champs et intentions de départ s&apos;afficheront ici.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-[190px] overflow-y-auto pr-1">
                      {activeData.hesitations.spots.slice(0, 6).map((sp, i) => (
                        <div key={i} className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${theme.subCard}`}>
                          <div className="min-w-0">
                            <p className={`font-bold truncate ${theme.textMain}`}>{sp.label}</p>
                            <p className={`text-[10px] ${theme.textMuted}`}>
                              {sp.type === "hover_hesitation"
                                ? `Survol sans clic${sp.avgSec ? ` (~${sp.avgSec}s)` : ""}`
                                : sp.type === "scroll_back"
                                  ? "Retour arrière / relecture"
                                  : sp.type === "form_abandon"
                                    ? "Abandon de champ formulaire"
                                    : sp.type === "exit_intent"
                                      ? "Intention de quitter l'onglet"
                                      : "Rage click"}
                              {sp.section ? ` · #${sp.section}` : ""}
                            </p>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 font-black shrink-0">
                            {sp.count}×
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {filteredJourneys.length === 0 ? (
                <div className={`rounded-3xl border p-10 text-center ${theme.card}`}>
                  <p className={`text-sm font-bold ${theme.textMain}`}>Aucun parcours ne correspond à ce filtre.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  {/* Liste des sessions */}
                  <div className={`lg:col-span-5 rounded-3xl border p-3 space-y-2 max-h-[600px] overflow-y-auto ${theme.card}`}>
                    {filteredJourneys.map((j) => {
                      const active = selectedJourney?.id === j.id;
                      const DevIcon = j.device === "mobile" ? Smartphone : j.device === "tablet" ? Tablet : Laptop;
                      return (
                        <button
                          key={j.id}
                          onClick={() => {
                            setSelectedJourneyId(j.id);
                            onSound?.();
                          }}
                          className={`w-full text-left p-3.5 rounded-2xl border transition-all space-y-1.5 ${
                            active
                              ? "border-indigo-500 bg-indigo-500/10 shadow-sm"
                              : `${theme.subCard} hover:border-indigo-400/50`
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <DevIcon className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                              <span className={`text-xs font-black truncate ${theme.textMain}`}>
                                {j.leadName || j.leadCompany || `${j.city || j.country || "Visiteur"} · ${j.source}`}
                              </span>
                            </div>
                            {j.converted ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 shrink-0">
                                ✅ Converti
                              </span>
                            ) : j.intentLevel === "hot" ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-600 dark:text-amber-300 shrink-0">
                                🔥 Chaud
                              </span>
                            ) : j.intentLevel === "hesitating" ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-orange-500/15 text-orange-600 dark:text-orange-300 shrink-0">
                                ⚠️ Hésitant
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-500/15 text-slate-500 dark:text-slate-300 shrink-0">
                                👀 Curieux
                              </span>
                            )}
                          </div>
                          <div className={`flex flex-wrap items-center gap-2 text-[10px] ${theme.textMuted}`}>
                            <span>{new Date(j.startedAt).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span>
                            <span>· {formatDuration(j.durationSec)}</span>
                            <span>· {j.pageCount} p.</span>
                            <span>· Scroll {j.maxScrollDepth}%</span>
                            {(j.city || j.country) && <span>· 📍 {j.city || j.country}</span>}
                          </div>
                          <p className={`text-[10px] font-mono truncate ${theme.textSoft}`}>
                            {j.entryPath} → {j.exitPath}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Détail Timeline du visiteur sélectionné */}
                  {selectedJourney && (
                    <div className={`lg:col-span-7 rounded-3xl border p-5 space-y-4 ${theme.card}`}>
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-dashed border-slate-300/40 dark:border-white/10">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className={`text-base font-black ${theme.textMain}`}>
                              {selectedJourney.leadName
                                ? `${selectedJourney.leadName}${selectedJourney.leadCompany ? ` (${selectedJourney.leadCompany})` : ""}`
                                : `Visiteur ${selectedJourney.visitorId.slice(0, 10)}`}
                            </h3>
                            {selectedJourney.intentLevel === "hot" && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-600 dark:text-amber-300">
                                🔥 Intention forte
                              </span>
                            )}
                            {selectedJourney.intentLevel === "hesitating" && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-orange-500/15 text-orange-600 dark:text-orange-300">
                                ⚠️ A hésité
                              </span>
                            )}
                            {selectedJourney.isReturning && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-500/15 text-indigo-500">
                                🔄 Récurrent
                              </span>
                            )}
                          </div>
                          {selectedJourney.leadEmail && (
                            <p className="text-xs font-bold text-indigo-500">{selectedJourney.leadEmail}</p>
                          )}
                          <div className={`flex flex-wrap items-center gap-2 text-[11px] ${theme.textMuted}`}>
                            <span>🌍 {selectedJourney.source}{selectedJourney.utmCampaign ? ` (${selectedJourney.utmCampaign})` : ""}</span>
                            <span>
                              · 📍{" "}
                              {[selectedJourney.city, selectedJourney.postal, selectedJourney.region, selectedJourney.country]
                                .filter(Boolean)
                                .join(", ") || "Localisation en cours"}
                            </span>
                            {selectedJourney.isp && <span>· 🏢 {selectedJourney.isp}</span>}
                            <span>· 💻 {selectedJourney.device} ({selectedJourney.os} / {selectedJourney.browser})</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <span className={`px-2.5 py-1 rounded-xl text-[11px] font-black border ${theme.subCard}`}>
                            ⏱️ {formatDuration(selectedJourney.durationSec)}
                          </span>
                          <span className={`px-2.5 py-1 rounded-xl text-[11px] font-black border ${theme.subCard}`}>
                            📜 Scroll {selectedJourney.maxScrollDepth}%
                          </span>
                        </div>
                      </div>

                      {/* Sections les plus regardées + Points d'hésitation de CE visiteur */}
                      {((selectedJourney.topSections && selectedJourney.topSections.length > 0) ||
                        (selectedJourney.hesitationSummary && selectedJourney.hesitationSummary.length > 0)) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {selectedJourney.topSections && selectedJourney.topSections.length > 0 && (
                            <div className={`rounded-2xl border p-3 space-y-1.5 ${theme.subCard}`}>
                              <p className="text-[10px] font-black uppercase tracking-wider text-indigo-500 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> Où il est resté longtemps
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {selectedJourney.topSections.map((ts, i) => (
                                  <span
                                    key={i}
                                    className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300"
                                  >
                                    #{ts.section} · {ts.sec}s
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          {selectedJourney.hesitationSummary && selectedJourney.hesitationSummary.length > 0 && (
                            <div className={`rounded-2xl border border-amber-500/30 bg-amber-500/5 p-3 space-y-1.5`}>
                              <p className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-300 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" /> Zones d&apos;hésitation
                              </p>
                              <ul className="space-y-1 text-[10px] font-semibold text-amber-700 dark:text-amber-200">
                                {selectedJourney.hesitationSummary.map((h, i) => (
                                  <li key={i} className="truncate">• {h}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}

                      {selectedJourney.cartServices.length > 0 && (
                        <div className={`rounded-2xl border p-3 flex flex-wrap items-center gap-2 ${theme.subCard}`}>
                          <span className="text-[11px] font-black flex items-center gap-1 text-indigo-500">
                            <ShoppingBag className="w-3.5 h-3.5" /> Services intéressés :
                          </span>
                          {selectedJourney.cartServices.map((svc, idx) => (
                            <span key={idx} className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                              {svc}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Timeline chronologique */}
                      <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                        <p className={`text-[11px] font-black uppercase tracking-wider ${theme.textSoft}`}>
                          Parcours chronologique ({selectedJourney.events.length} actions)
                        </p>
                        {selectedJourney.events.map((ev, idx) => {
                          const isConv = ["whatsapp_click", "cart_whatsapp", "form_submit", "phone_click", "diagnostic_pdf"].includes(ev.type);
                          const isRage = ev.type === "rage_click";
                          const isHesitation = ["hover_hesitation", "scroll_back", "form_abandon", "exit_intent"].includes(ev.type);
                          const isDwell = ev.type === "section_dwell";
                          return (
                            <div
                              key={idx}
                              className={`flex items-start gap-3 p-3 rounded-2xl border text-xs ${
                                isConv
                                  ? "border-emerald-500/40 bg-emerald-500/10"
                                  : isRage
                                    ? "border-rose-500/40 bg-rose-500/10"
                                    : isHesitation
                                      ? "border-amber-500/40 bg-amber-500/10"
                                      : isDwell
                                        ? "border-indigo-500/30 bg-indigo-500/5"
                                        : theme.subCard
                              }`}
                            >
                              <span className={`font-mono text-[10px] shrink-0 mt-0.5 ${theme.textSoft}`}>
                                {new Date(ev.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className={`font-bold ${theme.textMain}`}>
                                  {isConv ? "🎯 " : isRage ? "💢 " : isHesitation ? "⚠️ " : isDwell ? "⏱️ " : ev.type === "pageview" ? "👁️ " : "• "}
                                  {ev.name}
                                </p>
                                <div className={`flex flex-wrap items-center gap-2 text-[10px] mt-0.5 ${theme.textMuted}`}>
                                  <span className="font-mono">{ev.path}</span>
                                  {ev.section && <span>· #{ev.section}</span>}
                                  {ev.scrollDepth !== null && <span>· Scroll {ev.scrollDepth}%</span>}
                                  {ev.timeOnPageSec !== null && <span>· {ev.timeOnPageSec}s sur la page</span>}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ════════════════════════════════════════════════════ */}
          {/* SOUS-ONGLET 4 : PAGES, UTM & AUDIENCE                */}
          {/* ════════════════════════════════════════════════════ */}
          {subTab === "audience" && (
            <div className="space-y-5">
              {/* Tableau complet par Page */}
              <div className={`rounded-3xl border p-5 space-y-3 overflow-x-auto ${theme.card}`}>
                <div>
                  <h3 className={`text-sm font-black flex items-center gap-2 ${theme.textMain}`}>
                    <Eye className="w-4 h-4 text-indigo-500" />
                    Performance & Points de Sortie par Page
                  </h3>
                  <p className={`text-[11px] ${theme.textMuted}`}>Repère les pages qui retiennent les visiteurs vs celles où ils quittent le site</p>
                </div>
                <table className="w-full text-left text-xs min-w-[680px]">
                  <thead>
                    <tr className={`border-b ${theme.border} text-[10px] uppercase tracking-wider ${theme.textSoft}`}>
                      <th className="py-2.5 pr-3">Page</th>
                      <th className="py-2.5 px-2 text-right">Vues</th>
                      <th className="py-2.5 px-2 text-right">Entrées</th>
                      <th className="py-2.5 px-2 text-right">Temps moy.</th>
                      <th className="py-2.5 px-2 text-right">Scroll moy.</th>
                      <th className="py-2.5 px-2 text-right">Taux de sortie</th>
                      <th className="py-2.5 pl-2 text-right">Conversions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/40 dark:divide-white/5">
                    {activeData.pages.map((p) => (
                      <tr key={p.path} className="hover:bg-indigo-500/[0.04]">
                        <td className={`py-2.5 pr-3 font-mono font-bold ${theme.textMain}`}>
                          {p.path}
                          {p.rageClicks > 0 && (
                            <span className="ml-2 px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-500 text-[9px] font-sans font-black">
                              💢 {p.rageClicks}
                            </span>
                          )}
                        </td>
                        <td className={`py-2.5 px-2 text-right font-bold ${theme.textMain}`}>{p.views}</td>
                        <td className={`py-2.5 px-2 text-right ${theme.textMuted}`}>{p.entries}</td>
                        <td className={`py-2.5 px-2 text-right ${theme.textMuted}`}>{formatDuration(p.avgTimeSec)}</td>
                        <td className={`py-2.5 px-2 text-right ${theme.textMuted}`}>{p.avgScroll}%</td>
                        <td className="py-2.5 px-2 text-right">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                              p.exitRate >= 65
                                ? "bg-rose-500/15 text-rose-500"
                                : p.exitRate >= 45
                                  ? "bg-amber-500/15 text-amber-600 dark:text-amber-300"
                                  : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                            }`}
                          >
                            {p.exitRate}%
                          </span>
                        </td>
                        <td className="py-2.5 pl-2 text-right font-black text-emerald-500">{p.conversions}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Top CTAs + Services Populaires + Campagnes UTM */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                <div className={`rounded-3xl border p-5 space-y-3 ${theme.card}`}>
                  <h3 className={`text-sm font-black flex items-center gap-2 ${theme.textMain}`}>
                    <MousePointerClick className="w-4 h-4 text-indigo-500" />
                    Top Boutons & CTA Cliqués
                  </h3>
                  <div className="space-y-2">
                    {activeData.topCtas.length === 0 ? (
                      <p className={`text-xs ${theme.textMuted}`}>Aucun clic CTA enregistré.</p>
                    ) : (
                      activeData.topCtas.slice(0, 8).map((c, i) => (
                        <div key={i} className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${theme.subCard}`}>
                          <span className={`truncate font-semibold ${theme.textMain}`}>{c.label}</span>
                          <span className="font-black text-indigo-500 shrink-0">{c.clicks}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className={`rounded-3xl border p-5 space-y-3 ${theme.card}`}>
                  <h3 className={`text-sm font-black flex items-center gap-2 ${theme.textMain}`}>
                    <ShoppingBag className="w-4 h-4 text-emerald-500" />
                    Services les plus demandés
                  </h3>
                  <div className="space-y-2">
                    {activeData.popularServices.length === 0 ? (
                      <p className={`text-xs ${theme.textMuted}`}>Aucun service ajouté au panier pour l'instant.</p>
                    ) : (
                      activeData.popularServices.map((s, i) => (
                        <div key={i} className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${theme.subCard}`}>
                          <span className={`font-bold ${theme.textMain}`}>{s.service}</span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 font-black">
                            {s.count}×
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className={`rounded-3xl border p-5 space-y-3 ${theme.card}`}>
                  <h3 className={`text-sm font-black flex items-center gap-2 ${theme.textMain}`}>
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    Campagnes UTM (Pubs & Réseaux)
                  </h3>
                  <div className="space-y-2">
                    {activeData.campaigns.length === 0 ? (
                      <p className={`text-xs ${theme.textMuted}`}>
                        Ajoute <code className="font-mono">?utm_source=instagram&utm_campaign=offre</code> à tes liens pour tracker tes campagnes ici.
                      </p>
                    ) : (
                      activeData.campaigns.map((c, i) => (
                        <div key={i} className={`px-3 py-2.5 rounded-xl border text-xs space-y-0.5 ${theme.subCard}`}>
                          <div className="flex items-center justify-between">
                            <span className={`font-black ${theme.textMain}`}>{c.campaign}</span>
                            <span className="font-black text-emerald-500">{c.conversionRate}%</span>
                          </div>
                          <p className={`text-[10px] ${theme.textMuted}`}>
                            {c.source} / {c.medium} · {c.sessions} sessions · {c.conversions} conv.
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Audience : Appareils (Pie), Villes & Langues */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`rounded-3xl border p-5 space-y-2 ${theme.card}`}>
                  <h3 className={`text-sm font-black ${theme.textMain}`}>📱 Appareils</h3>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={activeData.audience.devices}
                          dataKey="sessions"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={38}
                          outerRadius={66}
                          paddingAngle={4}
                        >
                          {activeData.audience.devices.map((_, idx) => (
                            <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3 text-xs">
                    {activeData.audience.devices.map((d, idx) => (
                      <span key={d.name} className={`flex items-center gap-1.5 font-bold ${theme.textMain}`}>
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                        {d.name} ({d.share}%)
                      </span>
                    ))}
                  </div>
                </div>

                <div className={`rounded-3xl border p-5 space-y-2.5 ${theme.card}`}>
                  <h3 className={`text-sm font-black flex items-center gap-2 ${theme.textMain}`}>
                    <MapPin className="w-4 h-4 text-rose-500" /> Top Villes & Pays
                  </h3>
                  <div className="space-y-1.5">
                    {activeData.audience.cities.slice(0, 6).map((c) => (
                      <div key={c.name} className="flex items-center justify-between text-xs">
                        <span className={theme.textMain}>{c.name}</span>
                        <span className={`font-black ${theme.textMuted}`}>
                          {c.sessions} ({c.share}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={`rounded-3xl border p-5 space-y-2.5 ${theme.card}`}>
                  <h3 className={`text-sm font-black ${theme.textMain}`}>🗣️ Langues & Navigateurs</h3>
                  <div className="flex flex-wrap gap-2">
                    {activeData.audience.languages.map((l) => (
                      <span key={l.name} className={`px-2.5 py-1 rounded-xl border text-xs font-black ${theme.subCard} ${theme.textMain}`}>
                        {l.name} · {l.share}%
                      </span>
                    ))}
                  </div>
                  <div className="pt-2 space-y-1.5 border-t border-dashed border-slate-300/40 dark:border-white/10">
                    {activeData.audience.browsers.slice(0, 4).map((b) => (
                      <div key={b.name} className="flex items-center justify-between text-xs">
                        <span className={theme.textMuted}>{b.name}</span>
                        <span className={`font-bold ${theme.textMain}`}>{b.share}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {/* Activation 1-clic Microsoft Clarity (Replays Vidéo & Heatmaps) */}
              <div className={`rounded-3xl border p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${theme.card}`}>
                <div className="space-y-1">
                  <h3 className={`text-sm font-black flex items-center gap-2 ${theme.textMain}`}>
                    🎥 Replays Vidéo &amp; Heatmaps (Microsoft Clarity · Gratuit)
                    {claritySavedId && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                        ✅ Actif ({claritySavedId})
                      </span>
                    )}
                  </h3>
                  <p className={`text-[11px] ${theme.textMuted}`}>
                    Colle ton ID projet depuis{" "}
                    <a
                      href="https://clarity.microsoft.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-bold text-indigo-500"
                    >
                      clarity.microsoft.com
                    </a>{" "}
                    pour activer les replays vidéo de souris et cartes de chaleur sans redéployer.
                  </p>
                  {clarityMsg && <p className="text-[11px] font-bold text-emerald-500">{clarityMsg}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <input
                    value={clarityId}
                    onChange={(e) => setClarityId(e.target.value)}
                    placeholder="Ex. p9x7k2m4q1"
                    className={`px-3 py-2 rounded-xl border text-xs font-mono outline-none w-44 ${theme.inputBg}`}
                  />
                  <button
                    type="button"
                    onClick={saveClarityId}
                    disabled={claritySaving}
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-black hover:bg-indigo-500 transition disabled:opacity-50 cursor-pointer"
                  >
                    {claritySaving ? "..." : claritySavedId ? "Mettre à jour" : "Activer"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
