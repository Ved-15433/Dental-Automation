import type {
  AppointmentRecord,
  AppointmentRequestRecord,
  AppointmentStatus,
  LeadRecord,
  PatientRecord,
  PromotionRecord,
} from '../types';
import { supabase } from './supabase';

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
    appointment_request_id: request.id,
    name: request.name,
    address: request.address,
    phone: request.phone,
    reason: request.reason,
    custom_reason: request.custom_reason,
    appointment_date: request.appointment_date,
    appointment_time: request.appointment_time,
    status: request.status,
  });

  if (insertError) {
    if (insertError.code === '23505') {
      throw new Error('This appointment slot is already confirmed.');
    }
    throw new Error(insertError.message);
  }

  const { error: updateError } = await supabase
    .from('appointments_request')
    .update({ appointment_status: 'confirmed' })
    .eq('id', request.id);

  if (updateError) throw new Error(updateError.message);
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

export async function moveAppointmentRequestToLeads(request: AppointmentRequestRecord) {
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
}

export async function sendAppointmentToReview(appointment: AppointmentRecord) {
  if (appointment.appointment_request_id) {
    const { error: requestError } = await supabase
      .from('appointments_request')
      .update({ appointment_status: 'pending' })
      .eq('id', appointment.appointment_request_id);

    if (requestError) throw new Error(requestError.message);
  } else {
    const { error: insertError } = await supabase.from('appointments_request').insert({
      name: appointment.name,
      address: appointment.address,
      phone: appointment.phone,
      reason: appointment.reason,
      custom_reason: appointment.custom_reason,
      appointment_date: appointment.appointment_date,
      appointment_time: appointment.appointment_time,
      status: appointment.status,
      appointment_status: 'pending',
    });

    if (insertError) throw new Error(insertError.message);
  }

  await deleteAppointment(appointment.id);
}

export async function moveAppointmentToLeads(appointment: AppointmentRecord) {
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
}

export async function updateAppointmentStatus(id: string, status: AppointmentStatus) {
  const { error } = await supabase.from('appointments').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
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

export async function fetchPatients() {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as PatientRecord[];
}

export async function createPatient(
  values: Pick<PatientRecord, 'name' | 'phone' | 'treatment_history' | 'notes'>,
) {
  const { error } = await supabase.from('patients').insert(values);
  if (error) throw new Error(error.message);
}

export async function updatePatient(
  id: string,
  values: Pick<PatientRecord, 'name' | 'phone' | 'treatment_history' | 'notes'>,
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
