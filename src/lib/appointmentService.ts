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
  const phoneNormalized = normalizeContact(values.contactNumber);
  await assertNoActiveAppointmentRequest(phoneNormalized);

  const { data, error } = await supabase
    .from(APPOINTMENT_REQUESTS_TABLE)
    .insert({
      name: values.fullName,
      address: values.address,
      phone: values.contactNumber,
      phone_normalized: phoneNormalized,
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
      if (error.message.includes('appointments_request_active_phone_unique_idx')) {
        throw new Error(getDuplicateAppointmentRequestMessage());
      }

      throw new Error('This time slot is already booked. Please choose another available slot.');
    }

    throw new Error(error.message);
  }

  console.log('Appointment request saved to Supabase', {
    appointmentDate: values.appointmentDate,
    appointmentTime: values.appointmentTime,
    reason: values.reason,
  });

  await upsertBookedLeadFromAppointment(values);

  void sendAppointmentSubmissionWebhook({
    name: values.fullName,
    contact: values.contactNumber,
    reason: values.reason,
    created_at: data.created_at,
  });

  return { ok: true };
}

async function assertNoActiveAppointmentRequest(phoneNormalized: string) {
  const { data, error } = await supabase
    .from(APPOINTMENT_REQUESTS_TABLE)
    .select('id')
    .eq('phone_normalized', phoneNormalized)
    .in('appointment_status', ['pending', 'confirmed'])
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (data) {
    throw new Error(getDuplicateAppointmentRequestMessage());
  }
}

function getDuplicateAppointmentRequestMessage() {
  return 'An appointment request with this phone number already exists. Our clinic team will contact you shortly.';
}

async function upsertBookedLeadFromAppointment(values: AppointmentSubmission) {
  const contactNormalized = normalizeContact(values.contactNumber);
  const { data: existingLead, error: lookupError } = await supabase
    .from('leads')
    .select('id')
    .eq('contact_normalized', contactNormalized)
    .maybeSingle();

  if (lookupError) {
    throw new Error(lookupError.message);
  }

  if (existingLead) {
    const { error } = await supabase
      .from('leads')
      .update({ appointment_booked: true })
      .eq('id', existingLead.id);

    if (error) {
      throw new Error(error.message);
    }

    return;
  }

  const { error } = await supabase.from('leads').insert({
    name: values.fullName,
    contact: values.contactNumber,
    contact_normalized: contactNormalized,
    reason: values.reason,
    custom_reason: values.customReason ?? null,
    appointment_booked: true,
  });

  if (error) {
    throw new Error(error.message);
  }
}

function normalizeContact(contact: string) {
  const digits = contact.replace(/\D/g, '');
  return digits.length > 10 && digits.startsWith('91') ? digits.slice(2) : digits;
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
