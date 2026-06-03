create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,
  reason text not null,
  custom_reason text,
  appointment_booked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint leads_reason_check check (
    reason in (
      'Tooth Pain',
      'Braces',
      'Root Canal',
      'Teeth Cleaning',
      'Whitening',
      'Implants',
      'Consultation',
      'Emergency',
      'Other'
    )
  ),
  constraint leads_custom_reason_check check (
    reason <> 'Other' or nullif(trim(custom_reason), '') is not null
  )
);

create index if not exists leads_contact_idx
  on public.leads (contact);

create index if not exists leads_created_at_idx
  on public.leads (created_at);

create index if not exists leads_appointment_booked_idx
  on public.leads (appointment_booked);

drop trigger if exists leads_set_updated_at on public.leads;

create trigger leads_set_updated_at
before update on public.leads
for each row
execute function public.set_updated_at();

alter table public.leads enable row level security;

drop policy if exists "Anyone can create leads"
  on public.leads;

create policy "Anyone can create leads"
on public.leads
for insert
to anon, authenticated
with check (appointment_booked = false);

drop policy if exists "Temporary admin lead access"
  on public.leads;

create policy "Temporary admin lead access"
on public.leads
for all
to anon, authenticated
using (true)
with check (true);
