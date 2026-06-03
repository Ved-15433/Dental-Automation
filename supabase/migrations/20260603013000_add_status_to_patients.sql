alter table public.patients
add column if not exists status text not null default 'treated';

alter table public.patients
drop constraint if exists patients_status_check;

alter table public.patients
add constraint patients_status_check check (
  status in ('treated')
);

create index if not exists patients_status_idx
  on public.patients (status);
