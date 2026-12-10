import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { brokeredPreviewStorage } from '@/integrations/supabase/previewAuthStorage';

let client: SupabaseClient<Database> | undefined;
// Lazy initialization keeps browser storage outside SSR module evaluation.
export function getSupabase() {
  if (client) return client;
  const url = import.meta.env['VITE_SUPABASE_URL'];
  const key = import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error('Falta configurar la conexión con Supabase.');
  client = createClient<Database>(url, key, {
    auth: { storage: brokeredPreviewStorage(), persistSession: true, autoRefreshToken: true },
  });
  return client;
}
