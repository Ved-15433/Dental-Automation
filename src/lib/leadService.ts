import type { LeadSubmission } from '../types';
import { supabase } from './supabase';

export async function submitLead(values: LeadSubmission): Promise<{ ok: true }> {
  const { error } = await supabase.from('leads').insert({
    name: values.name,
    contact: values.contact,
    reason: values.reason,
    custom_reason: values.customReason ?? null,
    appointment_booked: false,
  });

  if (error) {
    throw new Error(error.message);
  }

  console.log('Lead saved to Supabase', {
    reason: values.reason,
  });

  return { ok: true };
}
