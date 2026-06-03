alter table public.appointments
add column if not exists appointment_status text not null default 'confirmed';

alter table public.appointments
drop constraint if exists appointments_appointment_status_check;

alter table public.appointments
add constraint appointments_appointment_status_check check (
  appointment_status in ('pending', 'confirmed', 'cancelled')
);

create index if not exists appointments_appointment_status_idx
  on public.appointments (appointment_status);
