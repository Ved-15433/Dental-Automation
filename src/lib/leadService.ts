import { DuplicateLeadError, type LeadSubmission } from '../types';
import { supabase } from './supabase';

const LEAD_WEBHOOK_URL = 'https://noahhsark.app.n8n.cloud/webhook-test/lead-data';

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

  const { data, error } = await supabase
    .from('leads')
    .insert({
      name: values.name,
      contact: values.contact,
      contact_normalized: normalizedContact,
      reason: values.reason,
      custom_reason: values.customReason ?? null,
      appointment_booked: false,
    })
    .select('created_at')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  console.log('Lead saved to Supabase', {
    reason: values.reason,
  });

  void sendLeadSubmissionWebhook({
    name: values.name,
    contact: values.contact,
    reason: values.reason,
    created_at: data.created_at,
  });

  return { ok: true };
}

async function sendLeadSubmissionWebhook(payload: {
  name: string;
  contact: string;
  reason: LeadSubmission['reason'];
  created_at: string;
}) {
  try {
    const response = await fetch(LEAD_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.warn('Lead webhook request failed', {
        status: response.status,
        statusText: response.statusText,
      });
      return;
    }

    console.log('Lead webhook request sent successfully', {
      contact: payload.contact,
    });
  } catch (error) {
    console.warn('Lead webhook request could not be sent', error);
  }
}

function normalizeContact(contact: string) {
  const digits = contact.replace(/\D/g, '');
  return digits.length > 10 && digits.startsWith('91') ? digits.slice(2) : digits;
}
