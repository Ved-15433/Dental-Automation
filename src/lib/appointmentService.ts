import type { AppointmentSubmission } from '../types';
import { supabase } from './supabase';

export async function fetchBookedTimeSlots(appointmentDate: string) {
  const { data: appointments, error: appointmentsError } = await supabase
    .from('appointments')
    .select('appointment_time')
    .eq('appointment_date', appointmentDate)
    .neq('status', 'cancelled');

  if (appointmentsError) {
    throw new Error(appointmentsError.message);
  }

  const { data: requests, error: requestsError } = await supabase
    .from('appointments_request')
    .select('appointment_time')
    .eq('appointment_date', appointmentDate)
    .in('appointment_status', ['pending', 'confirmed']);

  if (requestsError) {
    throw new Error(requestsError.message);
  }

  return new Set([
    ...(appointments ?? []).map((appointment) => appointment.appointment_time.slice(0, 5)),
    ...(requests ?? []).map((request) => request.appointment_time.slice(0, 5)),
  ]);
}

export async function submitAppointment(
  values: AppointmentSubmission,
): Promise<{ ok: true }> {
  const { error } = await supabase.from('appointments_request').insert({
    name: values.fullName,
    address: values.address,
    phone: values.contactNumber,
    reason: values.reason,
    custom_reason: values.customReason ?? null,
    appointment_date: values.appointmentDate,
    appointment_time: values.appointmentTime,
    appointment_status: 'pending',
  });

  if (error) {
    if (error.code === '23505') {
      throw new Error('This time slot is already booked. Please choose another available slot.');
    }

    throw new Error(error.message);
  }

  console.log('Appointment request saved to Supabase', {
    appointmentDate: values.appointmentDate,
    appointmentTime: values.appointmentTime,
    reason: values.reason,
  });

  return { ok: true };
}
