alter table public.leads
add column if not exists logged boolean not null default false;
