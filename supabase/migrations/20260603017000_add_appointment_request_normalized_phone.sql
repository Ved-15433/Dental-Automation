alter table public.appointments_request
add column if not exists phone_normalized text;

update public.appointments_request
set phone_normalized = case
  when length(regexp_replace(phone, '\D', '', 'g')) > 10
    and regexp_replace(phone, '\D', '', 'g') like '91%'
    then right(regexp_replace(phone, '\D', '', 'g'), 10)
  else regexp_replace(phone, '\D', '', 'g')
end
where phone_normalized is null;

alter table public.appointments_request
alter column phone_normalized set not null;

create index if not exists appointments_request_phone_normalized_idx
  on public.appointments_request (phone_normalized);

with ranked_active_requests as (
  select
    id,
    row_number() over (
      partition by phone_normalized
      order by created_at asc, id asc
    ) as active_request_rank
  from public.appointments_request
  where appointment_status in ('pending', 'confirmed')
)
update public.appointments_request
set
  appointment_status = 'cancelled',
  status = 'cancelled'
where id in (
  select id
  from ranked_active_requests
  where active_request_rank > 1
);

create unique index if not exists appointments_request_active_phone_unique_idx
on public.appointments_request (phone_normalized)
where appointment_status in ('pending', 'confirmed');
