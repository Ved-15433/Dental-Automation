create unique index if not exists appointments_active_slot_unique_idx
on public.appointments (appointment_date, appointment_time)
where status <> 'cancelled';
