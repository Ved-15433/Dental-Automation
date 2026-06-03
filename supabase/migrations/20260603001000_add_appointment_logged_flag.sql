alter table public.appointments
add column if not exists logged boolean not null default false;
