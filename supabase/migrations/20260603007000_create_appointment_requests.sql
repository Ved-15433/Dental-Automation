create table if not exists public.appointments_request (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null,
  phone text not null,
  reason text not null,
  custom_reason text,
  appointment_date date not null,
  appointment_time time not null,
  appointment_status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointments_request_status_check check (
    appointment_status in ('pending', 'confirmed')
  ),
  constraint appointments_request_reason_check check (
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
  constraint appointments_request_custom_reason_check check (
    reason <> 'Other' or nullif(trim(custom_reason), '') is not null
  ),
  constraint appointments_request_business_hours_check check (
    appointment_time >= time '09:00'
    and appointment_time <= time '19:00'
  )
);

create index if not exists appointments_request_date_idx
  on public.appointments_request (appointment_date);

create index if not exists appointments_request_status_idx
  on public.appointments_request (appointment_status);

create index if not exists appointments_request_phone_idx
  on public.appointments_request (phone);

create unique index if not exists appointments_request_active_slot_unique_idx
on public.appointments_request (appointment_date, appointment_time)
where appointment_status in ('pending', 'confirmed');

drop trigger if exists appointments_request_set_updated_at on public.appointments_request;

create trigger appointments_request_set_updated_at
before update on public.appointments_request
for each row
execute function public.set_updated_at();

drop trigger if exists appointments_request_validate_booking_window on public.appointments_request;

create trigger appointments_request_validate_booking_window
before insert or update of appointment_date, appointment_time on public.appointments_request
for each row
execute function public.validate_appointment_booking_window();

alter table public.appointments_request enable row level security;

drop policy if exists "Anyone can create appointment requests"
  on public.appointments_request;

create policy "Anyone can create appointment requests"
on public.appointments_request
for insert
to anon, authenticated
with check (
  appointment_status = 'pending'
  and appointment_date >= current_date
  and appointment_date <= current_date + 10
);

drop policy if exists "Temporary admin appointment request access"
  on public.appointments_request;

create policy "Temporary admin appointment request access"
on public.appointments_request
for all
to anon, authenticated
using (true)
with check (true);

alter table public.appointments
add column if not exists appointment_request_id uuid references public.appointments_request(id);

create unique index if not exists appointments_request_id_unique_idx
on public.appointments (appointment_request_id)
where appointment_request_id is not null;
