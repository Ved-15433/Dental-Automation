create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  treatment_history text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists patients_phone_idx
  on public.patients (phone);

create index if not exists patients_name_idx
  on public.patients (name);

drop trigger if exists patients_set_updated_at on public.patients;

create trigger patients_set_updated_at
before update on public.patients
for each row
execute function public.set_updated_at();

alter table public.patients enable row level security;

drop policy if exists "Temporary admin patient access"
  on public.patients;

create policy "Temporary admin patient access"
on public.patients
for all
to anon, authenticated
using (true)
with check (true);

create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists promotions_active_idx
  on public.promotions (active);

create index if not exists promotions_created_at_idx
  on public.promotions (created_at);

drop trigger if exists promotions_set_updated_at on public.promotions;

create trigger promotions_set_updated_at
before update on public.promotions
for each row
execute function public.set_updated_at();

alter table public.promotions enable row level security;

drop policy if exists "Temporary admin promotion access"
  on public.promotions;

create policy "Temporary admin promotion access"
on public.promotions
for all
to anon, authenticated
using (true)
with check (true);

insert into storage.buckets (id, name, public)
values ('promotion-images', 'promotion-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Temporary promotion image read"
  on storage.objects;

create policy "Temporary promotion image read"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'promotion-images');

drop policy if exists "Temporary promotion image upload"
  on storage.objects;

create policy "Temporary promotion image upload"
on storage.objects
for insert
to anon, authenticated
with check (bucket_id = 'promotion-images');
