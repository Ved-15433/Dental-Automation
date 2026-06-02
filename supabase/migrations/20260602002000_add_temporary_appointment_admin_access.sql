drop policy if exists "Temporary admin appointment access"
  on public.appointments;

create policy "Temporary admin appointment access"
on public.appointments
for all
to anon, authenticated
using (true)
with check (
  appointment_date >= current_date
  and appointment_date <= current_date + 10
);
