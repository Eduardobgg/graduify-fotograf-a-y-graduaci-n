import { createMiddleware } from '@tanstack/react-start';
import { getSupabase } from './supabase';
// Reuse the existing browser-held identity; this only attaches it to new server calls.
export const attachModuleAuth = createMiddleware({ type: 'function' }).client(async ({ next }) => {
  const { data } = await getSupabase().auth.getSession();
  return next({ headers: data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {} });
});
