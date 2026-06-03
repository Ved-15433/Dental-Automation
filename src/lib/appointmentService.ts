import type { AppointmentSubmission } from '../types';
import { supabase } from './supabase';

const APPOINTMENT_REQUESTS_TABLE = 'appointments_request';
const APPOINTMENT_WEBHOOK_URL = 'https://noahhsark.app.n8n.cloud/webhook-test/appointment-request';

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
    .from(APPOINTMENT_REQUESTS_TABLE)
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
  const { data, error } = await supabase
    .from(APPOINTMENT_REQUESTS_TABLE)
    .insert({
      name: values.fullName,
      address: values.address,
      phone: values.contactNumber,
      reason: values.reason,
      custom_reason: values.customReason ?? null,
      appointment_date: values.appointmentDate,
      appointment_time: values.appointmentTime,
      appointment_status: 'pending',
    })
    .select('created_at')
    .single();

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

  void sendAppointmentSubmissionWebhook({
    name: values.fullName,
    contact: values.contactNumber,
    reason: values.reason,
    created_at: data.created_at,
  });

  return { ok: true };
}

async function sendAppointmentSubmissionWebhook(payload: {
  name: string;
  contact: string;
  reason: AppointmentSubmission['reason'];
  created_at: string;
}) {
  try {
    const response = await fetch(APPOINTMENT_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.warn('Appointment webhook request failed', {
        status: response.status,
        statusText: response.statusText,
      });
      return;
    }

    console.log('Appointment webhook request sent successfully', {
      contact: payload.contact,
    });
  } catch (error) {
    console.warn('Appointment webhook request could not be sent', error);
  }
}
