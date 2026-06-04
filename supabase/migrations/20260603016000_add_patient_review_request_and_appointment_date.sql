alter table public.patients
add column if not exists review_req boolean not null default false;

alter table public.patients
add column if not exists appointment_date date;

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'patients'
      and column_name = 'review_requests'
  ) then
    execute 'update public.patients set review_req = review_requests where review_req = false';
  end if;
end $$;

update public.patients
set appointment_date = substring(treatment_history from ' on ([0-9]{4}-[0-9]{2}-[0-9]{2}) at ')::date
where appointment_date is null
  and treatment_history ~ ' on [0-9]{4}-[0-9]{2}-[0-9]{2} at ';

create index if not exists patients_review_req_idx
  on public.patients (review_req);

create index if not exists patients_appointment_date_idx
  on public.patients (appointment_date);
