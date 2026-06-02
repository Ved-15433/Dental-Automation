import type { AppointmentSubmission } from '../types';
import { supabase } from './supabase';

export async function submitAppointment(
  values: AppointmentSubmission,
): Promise<{ ok: true }> {
  const { error } = await supabase.from('appointments').insert({
    name: values.fullName,
    address: values.address,
    phone: values.contactNumber,
    reason: values.reason,
    custom_reason: values.customReason ?? null,
    appointment_date: values.appointmentDate,
    appointment_time: values.appointmentTime,
    status: 'pending',
  });

  if (error) {
    throw new Error(error.message);
  }

  console.log('Appointment saved to Supabase', {
    appointmentDate: values.appointmentDate,
    appointmentTime: values.appointmentTime,
    reason: values.reason,
  });

  return { ok: true };
}
