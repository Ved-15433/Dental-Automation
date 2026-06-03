alter table public.leads
add column if not exists contact_normalized text;

update public.leads
set contact_normalized = case
  when length(regexp_replace(contact, '\D', '', 'g')) > 10
    and regexp_replace(contact, '\D', '', 'g') like '91%'
    then right(regexp_replace(contact, '\D', '', 'g'), 10)
  else regexp_replace(contact, '\D', '', 'g')
end
where contact_normalized is null;

alter table public.leads
alter column contact_normalized set not null;

create unique index if not exists leads_contact_normalized_unique_idx
on public.leads (contact_normalized);
