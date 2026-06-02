create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null,
  phone text not null,
  reason text not null,
  custom_reason text,
  appointment_date date not null,
  appointment_time time not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointments_status_check check (
    status in ('pending', 'confirmed', 'completed', 'cancelled')
  ),
  constraint appointments_reason_check check (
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
  constraint appointments_custom_reason_check check (
    reason <> 'Other' or nullif(trim(custom_reason), '') is not null
  ),
  constraint appointments_business_hours_check check (
    appointment_time >= time '09:00'
    and appointment_time <= time '19:00'
  )
);

create index if not exists appointments_appointment_date_idx
  on public.appointments (appointment_date);

create index if not exists appointments_status_idx
  on public.appointments (status);

create index if not exists appointments_phone_idx
  on public.appointments (phone);

create index if not exists appointments_date_time_idx
  on public.appointments (appointment_date, appointment_time);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists appointments_set_updated_at on public.appointments;

create trigger appointments_set_updated_at
before update on public.appointments
for each row
execute function public.set_updated_at();

create or replace function public.validate_appointment_booking_window()
returns trigger
language plpgsql
as $$
begin
  if new.appointment_date < current_date then
    raise exception 'Appointment date cannot be in the past.';
  end if;

  if new.appointment_date > current_date + 10 then
    raise exception 'Appointment date must be within the next 10 days.';
  end if;

  return new;
end;
$$;

drop trigger if exists appointments_validate_booking_window on public.appointments;

create trigger appointments_validate_booking_window
before insert or update on public.appointments
for each row
execute function public.validate_appointment_booking_window();

alter table public.appointments enable row level security;

drop policy if exists "Anyone can create appointment requests"
  on public.appointments;

create policy "Anyone can create appointment requests"
on public.appointments
for insert
to anon, authenticated
with check (
  status = 'pending'
  and appointment_date >= current_date
  and appointment_date <= current_date + 10
);
