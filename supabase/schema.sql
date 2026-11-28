-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Users are handled by Supabase Auth (auth.users), so there is no users table here.

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  destination text not null,
  days int not null,
  trip_type text,
  activities text,
  weather_summary text,
  start_date date,
  end_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  category text not null default 'Other',
  packed boolean not null default false,
  seq bigint generated always as identity -- keeps items in the order they were added
);

create index if not exists items_trip_id_idx on public.items(trip_id);
create index if not exists trips_user_id_idx on public.trips(user_id);

-- Row Level Security: each user can only see and change their own rows.
alter table public.trips enable row level security;
alter table public.items enable row level security;

create policy "trips: own rows" on public.trips
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "items: own rows" on public.items
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.trips t where t.id = trip_id and t.user_id = auth.uid())
  );
