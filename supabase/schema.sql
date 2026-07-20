-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create horses table
create table public.horses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  current_fitness_level text default 'baseline' check (current_fitness_level in ('baseline', 'building', 'peak')),
  feed_kg_per_day numeric(5,2),
  balancer_kg_per_day numeric(5,2),
  program_start_date date not null,
  created_at timestamptz default now() not null
);

-- Create session_logs table
create table public.session_logs (
  id uuid primary key default gen_random_uuid(),
  horse_id uuid references public.horses(id) on delete cascade not null,
  log_date date not null,
  session_type text not null check (session_type in (
    'lunge_conditioning', 'saddle_conditioning', 'games_skills', 'active_rest_hack', 'full_rest'
  )),
  completed boolean default false not null,
  notes text,
  recovery_time_minutes integer,
  details jsonb,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique (horse_id, log_date)
);

-- Enable Row Level Security
alter table public.horses enable row level security;
alter table public.session_logs enable row level security;

-- Open access: no login in this app, so policies allow the public anon key to read/write
-- freely. Anyone with this project's URL + anon key can see/edit this data — acceptable
-- only because this is a personal app, not something exposed to untrusted users.
create policy "Anyone can view horses"
  on public.horses for select
  using (true);

create policy "Anyone can insert horses"
  on public.horses for insert
  with check (true);

create policy "Anyone can update horses"
  on public.horses for update
  using (true);

create policy "Anyone can delete horses"
  on public.horses for delete
  using (true);

create policy "Anyone can view session logs"
  on public.session_logs for select
  using (true);

create policy "Anyone can insert session logs"
  on public.session_logs for insert
  with check (true);

create policy "Anyone can update session logs"
  on public.session_logs for update
  using (true);

create policy "Anyone can delete session logs"
  on public.session_logs for delete
  using (true);

-- Keep updated_at current on session_logs
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger session_logs_set_updated_at
  before update on public.session_logs
  for each row execute function public.set_updated_at();

-- Indexes
create index idx_session_logs_horse_id on public.session_logs(horse_id);
create index idx_session_logs_log_date on public.session_logs(log_date);
create index idx_session_logs_horse_date on public.session_logs(horse_id, log_date);
