import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

function assertEnvValue(value: string | undefined, name: string): string {
  if (!value || value.trim().length === 0) {
    throw new Error(
      `Missing ${name}. Add it to your .env file before using Supabase.`,
    );
  }

  return value;
}

export const supabase = createClient(
  assertEnvValue(supabaseUrl, 'VITE_SUPABASE_URL'),
  assertEnvValue(supabaseKey, 'VITE_SUPABASE_PUBLISHABLE_KEY'),
);

export async function testSupabaseConnection() {
  try {
    const { error } = await supabase.from('appointments').select('id').limit(1);

    if (error) {
      console.error('Supabase connection test failed:', error.message);
      return { ok: false, error };
    }

    console.log('Supabase connection test succeeded.');
    return { ok: true, error: null };
  } catch (error) {
    console.error('Supabase connection test failed:', error);
    return { ok: false, error };
  }
}
