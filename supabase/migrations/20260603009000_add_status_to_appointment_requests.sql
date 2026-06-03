alter table public.appointments_request
add column if not exists status text not null default 'pending';

alter table public.appointments_request
drop constraint if exists appointments_request_status_value_check;

alter table public.appointments_request
add constraint appointments_request_status_value_check check (
  status in ('pending', 'confirmed', 'completed', 'cancelled')
);
