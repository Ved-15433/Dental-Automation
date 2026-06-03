import { DuplicateLeadError, type LeadSubmission } from '../types';
import { supabase } from './supabase';

export async function submitLead(values: LeadSubmission): Promise<{ ok: true }> {
  const normalizedContact = normalizeContact(values.contact);
  const { data: existingLead, error: lookupError } = await supabase
    .from('leads')
    .select('id')
    .eq('contact_normalized', normalizedContact)
    .maybeSingle();

  if (lookupError) {
    throw new Error(lookupError.message);
  }

  if (existingLead) {
    throw new DuplicateLeadError();
  }

  const { error } = await supabase.from('leads').insert({
    name: values.name,
    contact: values.contact,
    contact_normalized: normalizedContact,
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

function normalizeContact(contact: string) {
  const digits = contact.replace(/\D/g, '');
  return digits.length > 10 && digits.startsWith('91') ? digits.slice(2) : digits;
}
