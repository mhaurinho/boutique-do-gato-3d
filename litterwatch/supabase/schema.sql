-- ============================================================================
-- LitterWatch App by Boutique do Gato — Supabase / PostgreSQL Schema
-- Modelo Software-First para Câmeras Caseiras (Tapo, Intelbras, Xiaomi, Celular)
-- ============================================================================

create extension if not exists pgcrypto;
create extension if not exists vector;

-- 1. Contas / Casas de Tutores
create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null,
  name text not null,
  whatsapp_phone text,
  plan_tier text not null default 'free' check (plan_tier in ('free', 'plus', 'clube_cats_best')),
  created_at timestamptz not null default now()
);

-- 2. Gatos cadastrados (com embedding DINOv2 para Re-ID multi-gato)
create table if not exists public.cats (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  name text not null,
  coat_description text,
  birth_year int,
  baseline_daily_visits numeric(4,2) not null default 3.0,
  baseline_avg_duration_s numeric(6,2) not null default 72.0,
  reid_embedding vector(512),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_cats_household on public.cats(household_id);

-- 3. Câmeras Caseiras Conectadas (RTSP / ONVIF / Celular Antigo)
create table if not exists public.cameras (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  label text not null,
  source_type text not null default 'rtsp_wifi' check (source_type in ('rtsp_wifi', 'old_smartphone', 'webcam')),
  camera_brand text not null default 'TP-Link Tapo',
  box_mode text not null default 'open_roi' check (box_mode in ('open_roi', 'closed_doorway')),
  sample_fps numeric(4,2) not null default 1.5,
  -- ROI normalizada { x1, y1, x2, y2 } desenhada pelo tutor sobre o preview
  roi_box jsonb not null default '{"x1":0.22,"y1":0.40,"x2":0.78,"y2":0.88}'::jsonb,
  catalog_litter_product_id text default 'cats-best-original',
  litter_change_threshold_visits int not null default 50,
  visits_since_litter_change int not null default 0,
  last_heartbeat_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_cameras_household on public.cameras(household_id);

-- 4. Visitas à Caixa de Areia (apenas metadados leves + snapshot opcional)
create table if not exists public.visits (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  camera_id uuid not null references public.cameras(id) on delete cascade,
  cat_id uuid references public.cats(id) on delete set null,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  duration_s numeric(7,2) generated always as (extract(epoch from (ended_at - started_at))) stored,
  detection_confidence numeric(4,3) not null default 0.900,
  reid_confidence numeric(4,3),
  lighting_mode text not null default 'day' check (lighting_mode in ('day', 'ir_night')),
  behavior_hint text default 'visit' check (behavior_hint in ('visit', 'urination_posture', 'defecation_posture', 'sniff_only', 'prolonged_stay')),
  snapshot_r2_key text,
  is_anomaly boolean not null default false,
  anomaly_reason text,
  created_at timestamptz not null default now()
);

create index if not exists idx_visits_household_started on public.visits(household_id, started_at desc);
create index if not exists idx_visits_cat_started on public.visits(cat_id, started_at desc);

-- 5. Alertas Comportamentais & Reposição Boutique do Gato
create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  cat_id uuid references public.cats(id) on delete set null,
  camera_id uuid references public.cameras(id) on delete set null,
  alert_type text not null check (alert_type in ('frequency_spike', 'long_duration', 'low_activity', 'litter_replenishment')),
  severity text not null default 'info' check (severity in ('info', 'attention', 'urgent_vet_observation')),
  title text not null,
  message text not null,
  recommended_catalog_ids text[] default '{}',
  sent_via_whatsapp boolean not null default false,
  acknowledged_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_alerts_household_created on public.alerts(household_id, created_at desc);

-- 6. View resumo diário por gato (gráficos + relatório veterinário)
create or replace view public.cat_daily_summary as
select
  cat_id,
  household_id,
  date_trunc('day', started_at) as day,
  count(*) as total_visits,
  round(avg(duration_s)::numeric, 1) as avg_duration_s,
  round(max(duration_s)::numeric, 1) as max_duration_s,
  count(*) filter (where is_anomaly) as anomaly_count
from public.visits
group by cat_id, household_id, date_trunc('day', started_at);

-- 7. Row Level Security (RLS)
alter table public.households enable row level security;
alter table public.cats enable row level security;
alter table public.cameras enable row level security;
alter table public.visits enable row level security;
alter table public.alerts enable row level security;

create policy "owners_manage_households" on public.households
  for all using (auth.uid() = owner_user_id);

create policy "owners_manage_cats" on public.cats
  for all using (
    exists (
      select 1 from public.households h
      where h.id = cats.household_id and h.owner_user_id = auth.uid()
    )
  );

create policy "owners_manage_cameras" on public.cameras
  for all using (
    exists (
      select 1 from public.households h
      where h.id = cameras.household_id and h.owner_user_id = auth.uid()
    )
  );

create policy "owners_manage_visits" on public.visits
  for all using (
    exists (
      select 1 from public.households h
      where h.id = visits.household_id and h.owner_user_id = auth.uid()
    )
  );

create policy "owners_manage_alerts" on public.alerts
  for all using (
    exists (
      select 1 from public.households h
      where h.id = alerts.household_id and h.owner_user_id = auth.uid()
    )
  );
