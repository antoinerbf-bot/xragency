-- ═══════════════════════════════════════════════════════════════════════
-- XR AGENCY — Analytics First-Party & Parcours Utilisateurs (Direction Only)
-- ═══════════════════════════════════════════════════════════════════════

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
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  gclid text,
  fbclid text,
  device_type text not null default 'desktop' check (device_type in ('mobile', 'tablet', 'desktop')),
  browser text,
  os text,
  screen_width int,
  screen_height int,
  language text,
  country text,
  city text,
  region text,
  is_returning boolean not null default false,
  is_bounce boolean not null default true,
  converted boolean not null default false,
  conversion_type text,
  lead_name text,
  lead_email text,
  lead_company text,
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
  section text,
  element_text text,
  metadata jsonb not null default '{}'::jsonb,
  scroll_depth int,
  time_on_page_sec int,
  created_at timestamptz not null default now()
);

-- Index haute performance pour requêtes dashboard
create index if not exists idx_analytics_sessions_started_at on public.analytics_sessions(started_at desc);
create index if not exists idx_analytics_sessions_last_seen on public.analytics_sessions(last_seen_at desc);
create index if not exists idx_analytics_sessions_visitor on public.analytics_sessions(visitor_id);
create index if not exists idx_analytics_sessions_source on public.analytics_sessions(traffic_source);
create index if not exists idx_analytics_sessions_converted on public.analytics_sessions(converted);
create index if not exists idx_analytics_sessions_entry_path on public.analytics_sessions(entry_path);
create index if not exists idx_analytics_sessions_exit_path on public.analytics_sessions(exit_path);

create index if not exists idx_analytics_events_session on public.analytics_events(session_id, created_at asc);
create index if not exists idx_analytics_events_created on public.analytics_events(created_at desc);
create index if not exists idx_analytics_events_type on public.analytics_events(event_type);
create index if not exists idx_analytics_events_path on public.analytics_events(path);

-- ── Sécurité RLS stricte ──
-- Aucun accès direct depuis le client anon.
-- Seul le serveur (service_role) via /api/analytics/collect (écriture)
-- et /api/analytics/dashboard (lecture strictement réservée à la session Antoine) accède à ces tables.
alter table public.analytics_sessions enable row level security;
alter table public.analytics_events enable row level security;
