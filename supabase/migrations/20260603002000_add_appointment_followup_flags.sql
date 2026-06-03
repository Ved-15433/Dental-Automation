alter table public.appointments
add column if not exists review_req boolean not null default false,
add column if not exists cancelled_followup boolean not null default false,
add column if not exists followup boolean not null default false;
