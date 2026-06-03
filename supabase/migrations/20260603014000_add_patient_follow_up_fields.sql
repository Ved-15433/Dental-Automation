alter table public.patients
add column if not exists follow_up_date date not null default ((current_date + interval '3 months')::date);

alter table public.patients
add column if not exists follow_up_req boolean not null default false;

create index if not exists patients_follow_up_date_idx
  on public.patients (follow_up_date);

create index if not exists patients_follow_up_req_idx
  on public.patients (follow_up_req);
