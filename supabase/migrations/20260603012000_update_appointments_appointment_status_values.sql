update public.appointments
set appointment_status = 'booked'
where appointment_status = 'pending';

alter table public.appointments
drop constraint if exists appointments_appointment_status_check;

alter table public.appointments
add constraint appointments_appointment_status_check check (
  appointment_status in ('confirmed', 'booked', 'cancelled')
);
