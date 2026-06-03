alter table public.appointments_request
drop constraint if exists appointments_request_status_check;

alter table public.appointments_request
add constraint appointments_request_status_check check (
  appointment_status in ('pending', 'confirmed', 'cancelled')
);
