import type {
  AppointmentRecord,
  AppointmentRequestRecord,
  AppointmentStatus,
  LeadRecord,
  PatientRecord,
  PromotionRecord,
} from '../types';
import { supabase } from './supabase';

const CONFIRMED_APPOINTMENT_WEBHOOK_URL = 'https://noahhsark.app.n8n.cloud/webhook-test/appointment-confirmed';
const CANCELLED_APPOINTMENT_WEBHOOK_URL = 'https://noahhsark.app.n8n.cloud/webhook-test/cancelled-appointment';

export async function fetchAppointments() {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .order('appointment_date', { ascending: true })
    .order('appointment_time', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as AppointmentRecord[];
}

export async function fetchPendingAppointmentRequests() {
  const { data, error } = await supabase
    .from('appointments_request')
    .select('*')
    .eq('appointment_status', 'pending')
    .order('appointment_date', { ascending: true })
    .order('appointment_time', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as AppointmentRequestRecord[];
}

export async function confirmAppointmentRequest(request: AppointmentRequestRecord) {
  const { error: insertError } = await supabase.from('appointments').insert({
    name: request.name,
    address: request.address,
    phone: request.phone,
    reason: request.reason,
    custom_reason: request.custom_reason,
    appointment_date: request.appointment_date,
    appointment_time: request.appointment_time,
    status: request.status,
    appointment_status: 'confirmed',
  });

  if (insertError) {
    if (insertError.code === '23505') {
      throw new Error('This appointment slot is already confirmed.');
    }
    throw new Error(insertError.message);
  }

  const { error: deleteError } = await supabase
    .from('appointments_request')
    .delete()
    .eq('id', request.id);

  if (deleteError) throw new Error(deleteError.message);

  void sendConfirmedAppointmentWebhook({
    ...request,
    appointment_status: 'confirmed',
  });
}

async function sendConfirmedAppointmentWebhook(payload: AppointmentRequestRecord) {
  try {
    const response = await fetch(CONFIRMED_APPOINTMENT_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.warn('Confirmed appointment webhook request failed', {
        status: response.status,
        statusText: response.statusText,
      });
      return;
    }

    console.log('Confirmed appointment webhook request sent successfully', {
      appointmentRequestId: payload.id,
      phone: payload.phone,
    });
  } catch (error) {
    console.warn('Confirmed appointment webhook request could not be sent', error);
  }
}

export async function updateAppointmentRequest(
  id: string,
  values: Pick<
    AppointmentRequestRecord,
    | 'name'
    | 'address'
    | 'phone'
    | 'reason'
    | 'custom_reason'
    | 'appointment_date'
    | 'appointment_time'
    | 'status'
    | 'appointment_status'
  >,
) {
  const { error } = await supabase.from('appointments_request').update(values).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function moveAppointmentRequestToLeads(
  request: AppointmentRequestRecord,
  options: { sendCancellationWebhook?: boolean } = {},
) {
  await upsertLeadFromAppointmentLike({
    name: request.name,
    contact: request.phone,
    reason: request.reason,
    customReason: request.custom_reason,
  });

  const { error } = await supabase
    .from('appointments_request')
    .update({
      appointment_status: 'cancelled',
      status: 'cancelled',
    })
    .eq('id', request.id);

  if (error) throw new Error(error.message);

  if (options.sendCancellationWebhook) {
    void sendCancelledAppointmentWebhook(request);
  }
}

export async function sendAppointmentToReview(appointment: AppointmentRecord) {
  await deletePatientCopyForAppointment(appointment);

  const { error: insertError } = await supabase.from('appointments_request').insert({
    name: appointment.name,
    address: appointment.address,
    phone: appointment.phone,
    reason: appointment.reason,
    custom_reason: appointment.custom_reason,
    appointment_date: appointment.appointment_date,
    appointment_time: appointment.appointment_time,
    status: 'pending',
    appointment_status: 'pending',
  });

  if (insertError) throw new Error(insertError.message);

  await deleteAppointment(appointment.id);
}

export async function moveAppointmentToLeads(
  appointment: AppointmentRecord,
  options: { sendCancellationWebhook?: boolean } = {},
) {
  await deletePatientCopyForAppointment(appointment);

  await upsertLeadFromAppointmentLike({
    name: appointment.name,
    contact: appointment.phone,
    reason: appointment.reason,
    customReason: appointment.custom_reason,
  });

  if (appointment.appointment_request_id) {
    const { error: requestError } = await supabase
      .from('appointments_request')
      .update({
        appointment_status: 'cancelled',
        status: 'cancelled',
      })
      .eq('id', appointment.appointment_request_id);

    if (requestError) throw new Error(requestError.message);
  }

  await deleteAppointment(appointment.id);

  if (options.sendCancellationWebhook) {
    void sendCancelledAppointmentWebhook(appointment);
  }
}

export async function moveAppointmentToPatients(appointment: AppointmentRecord, followUpDate: string) {
  const { error: statusError } = await supabase
    .from('appointments')
    .update({ status: 'treated' })
    .eq('id', appointment.id);

  if (statusError) throw new Error(statusError.message);

  const treatmentHistory = getTreatmentHistoryForAppointment(appointment);
  const { data: existingPatient, error: lookupError } = await supabase
    .from('patients')
    .select('id')
    .eq('phone', appointment.phone)
    .eq('treatment_history', treatmentHistory)
    .maybeSingle();

  if (lookupError) throw new Error(lookupError.message);
  if (existingPatient) return;

  const { error: patientError } = await supabase.from('patients').insert({
    name: appointment.name,
    phone: appointment.phone,
    status: 'treated',
    appointment_date: appointment.appointment_date,
    follow_up_date: followUpDate,
    treatment_history: treatmentHistory,
    notes: appointment.address ? `Address: ${appointment.address}` : null,
  });

  if (patientError) throw new Error(patientError.message);
}

export async function markAppointmentPending(appointment: AppointmentRecord) {
  const { error } = await supabase
    .from('appointments')
    .update({ status: 'pending' })
    .eq('id', appointment.id);

  if (error) throw new Error(error.message);

  await deletePatientCopyForAppointment(appointment);
}

export async function updateAppointmentStatus(id: string, status: AppointmentStatus) {
  const { error } = await supabase.from('appointments').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
}

async function deletePatientCopyForAppointment(appointment: AppointmentRecord) {
  const { error } = await supabase
    .from('patients')
    .delete()
    .eq('phone', appointment.phone)
    .eq('treatment_history', getTreatmentHistoryForAppointment(appointment));

  if (error) throw new Error(error.message);
}

async function sendCancelledAppointmentWebhook(payload: AppointmentRecord | AppointmentRequestRecord) {
  try {
    const response = await fetch(CANCELLED_APPOINTMENT_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.warn('Cancelled appointment webhook request failed', {
        status: response.status,
        statusText: response.statusText,
      });
      return;
    }

    console.log('Cancelled appointment webhook request sent successfully', {
      appointmentId: payload.id,
      phone: payload.phone,
    });
  } catch (error) {
    console.warn('Cancelled appointment webhook request could not be sent', error);
  }
}

function getTreatmentHistoryForAppointment(appointment: AppointmentRecord) {
  const visitReason =
    appointment.reason === 'Other' && appointment.custom_reason
      ? appointment.custom_reason
      : appointment.reason;

  return `Treated appointment: ${visitReason} on ${appointment.appointment_date} at ${appointment.appointment_time.slice(0, 5)}.`;
}

async function upsertLeadFromAppointmentLike({
  name,
  contact,
  reason,
  customReason,
}: {
  name: string;
  contact: string;
  reason: AppointmentRecord['reason'];
  customReason: string | null;
}) {
  const contactNormalized = normalizeContact(contact);
  const { error } = await supabase.from('leads').upsert(
    {
      name,
      contact,
      contact_normalized: contactNormalized,
      reason,
      custom_reason: customReason,
      appointment_booked: false,
      logged: false,
    },
    {
      onConflict: 'contact_normalized',
    },
  );

  if (error) throw new Error(error.message);
}

function normalizeContact(contact: string) {
  const digits = contact.replace(/\D/g, '');
  return digits.length > 10 && digits.startsWith('91') ? digits.slice(2) : digits;
}

export async function updateAppointment(
  id: string,
  values: Pick<AppointmentRecord, 'name' | 'phone' | 'reason' | 'appointment_date' | 'appointment_time' | 'status'>,
) {
  const { error } = await supabase.from('appointments').update(values).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteAppointment(id: string) {
  const { error } = await supabase.from('appointments').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchLeads() {
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as LeadRecord[];
}

export async function deleteLead(id: string) {
  const { error } = await supabase.from('leads').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchPatients() {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as PatientRecord[];
}

export async function createPatient(
  values: Pick<PatientRecord, 'name' | 'phone' | 'review_req' | 'appointment_date' | 'treatment_history' | 'notes'>,
) {
  const { error } = await supabase.from('patients').insert(values);
  if (error) throw new Error(error.message);
}

export async function updatePatient(
  id: string,
  values: Pick<PatientRecord, 'name' | 'phone' | 'review_req' | 'appointment_date' | 'treatment_history' | 'notes'>,
) {
  const { error } = await supabase.from('patients').update(values).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deletePatient(id: string) {
  const { error } = await supabase.from('patients').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchPromotions() {
  const { data, error } = await supabase
    .from('promotions')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as PromotionRecord[];
}

export async function uploadPromotionImage(file: File) {
  const extension = file.name.split('.').pop() || 'jpg';
  const path = `promotions/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from('promotion-images').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from('promotion-images').getPublicUrl(path);
  return data.publicUrl;
}

export async function createPromotion(
  values: Pick<PromotionRecord, 'title' | 'description' | 'image_url' | 'active'>,
) {
  const { error } = await supabase.from('promotions').insert(values);
  if (error) throw new Error(error.message);
}

export async function updatePromotion(
  id: string,
  values: Pick<PromotionRecord, 'title' | 'description' | 'image_url' | 'active'>,
) {
  const { error } = await supabase.from('promotions').update(values).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function togglePromotion(id: string, active: boolean) {
  const { error } = await supabase.from('promotions').update({ active }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deletePromotion(id: string) {
  const { error } = await supabase.from('promotions').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
