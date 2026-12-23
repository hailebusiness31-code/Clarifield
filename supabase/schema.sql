-- Clarifield Global Trust Layer: Supabase PostgreSQL Schema & RLS Setup
-- Apply in Supabase SQL Editor when enabling NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY.

create table if not exists public.projects (
  id text primary key,
  code text not null unique,
  title text not null,
  sponsor_org text not null,
  sponsor_hub_id text not null,
  region_id text not null,
  category text not null,
  status text not null default 'ACTIVE',
  target_samples integer not null default 100,
  verified_samples integer not null default 0,
  pending_samples integer not null default 0,
  flagged_samples integer not null default 0,
  escrow_budget_usd numeric(12, 2) not null default 0,
  escrow_released_usd numeric(12, 2) not null default 0,
  local_currency text not null,
  unit_payout_usd numeric(10, 2) not null,
  unit_payout_local numeric(14, 2) not null,
  verifier_stipend_usd numeric(10, 2) not null,
  summary text not null,
  protocol jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.evidence_samples (
  id text primary key,
  project_id text not null references public.projects(id) on delete cascade,
  region_id text not null,
  collector_id text not null,
  collector_handle text not null,
  verifier_id text,
  verifier_handle text,
  submitted_at timestamptz not null default now(),
  stage text not null default 'VERIFIER_REVIEW',
  answers jsonb not null default '[]'::jsonb,
  audio jsonb not null default '{}'::jsonb,
  photo jsonb not null default '{}'::jsonb,
  gps jsonb not null default '{}'::jsonb,
  fpic_consent jsonb not null default '{}'::jsonb,
  sha256_hash text not null,
  verified_integrity boolean not null default true,
  risk_triage jsonb not null default '{}'::jsonb,
  escrow_transaction_id text not null
);

create table if not exists public.escrow_transactions (
  id text primary key,
  project_id text not null references public.projects(id) on delete cascade,
  sample_id text not null,
  region_id text not null,
  sponsor_org text not null,
  collector_id text not null,
  verifier_id text not null,
  base_currency text not null default 'USD',
  gross_amount_usd numeric(12, 2) not null,
  platform_fee_usd numeric(12, 2) not null,
  verifier_stipend_usd numeric(12, 2) not null,
  net_collector_payout_usd numeric(12, 2) not null,
  local_currency text not null,
  fx_rate_per_usd numeric(14, 4) not null,
  net_collector_payout_local numeric(16, 2) not null,
  status text not null default 'AUDIT_PENDING',
  created_at timestamptz not null default now(),
  settled_at timestamptz,
  ledger_hash text not null
);

-- Explicit schema & table grants required for anon + authenticated PostgREST access
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.projects to anon, authenticated;
grant select, insert, update, delete on public.evidence_samples to anon, authenticated;
grant select, insert, update, delete on public.escrow_transactions to anon, authenticated;

alter table public.projects enable row level security;
alter table public.evidence_samples enable row level security;
alter table public.escrow_transactions enable row level security;

-- Idempotent RLS policies for anon & authenticated clients
drop policy if exists "Public read projects" on public.projects;
create policy "Public read projects"
  on public.projects for select to anon, authenticated using (true);

drop policy if exists "Insert projects" on public.projects;
create policy "Insert projects"
  on public.projects for insert to anon, authenticated with check (true);

drop policy if exists "Update projects" on public.projects;
create policy "Update projects"
  on public.projects for update to anon, authenticated using (true) with check (true);

drop policy if exists "Public read evidence_samples" on public.evidence_samples;
create policy "Public read evidence_samples"
  on public.evidence_samples for select to anon, authenticated using (true);

drop policy if exists "Insert evidence_samples" on public.evidence_samples;
create policy "Insert evidence_samples"
  on public.evidence_samples for insert to anon, authenticated with check (true);

drop policy if exists "Update evidence_samples" on public.evidence_samples;
create policy "Update evidence_samples"
  on public.evidence_samples for update to anon, authenticated using (true) with check (true);

drop policy if exists "Public read escrow_transactions" on public.escrow_transactions;
create policy "Public read escrow_transactions"
  on public.escrow_transactions for select to anon, authenticated using (true);

drop policy if exists "Insert escrow_transactions" on public.escrow_transactions;
create policy "Insert escrow_transactions"
  on public.escrow_transactions for insert to anon, authenticated with check (true);

drop policy if exists "Update escrow_transactions" on public.escrow_transactions;
create policy "Update escrow_transactions"
  on public.escrow_transactions for update to anon, authenticated using (true) with check (true);

notify pgrst, 'reload schema';
