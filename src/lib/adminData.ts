import type {
  AppointmentRecord,
  AppointmentStatus,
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

export async function updateAppointmentStatus(id: string, status: AppointmentStatus) {
  const { error } = await supabase.from('appointments').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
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
