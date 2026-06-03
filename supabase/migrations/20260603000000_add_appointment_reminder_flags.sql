alter table public.appointments
add column if not exists reminder_24_sent boolean not null default false,
add column if not exists reminder_2_sent boolean not null default false;
