drop trigger if exists appointments_validate_booking_window on public.appointments;

drop trigger if exists appointments_request_validate_booking_window on public.appointments_request;

drop policy if exists "Temporary admin appointment access"
  on public.appointments;

create policy "Temporary admin appointment access"
on public.appointments
for all
to anon, authenticated
using (true)
with check (true);
