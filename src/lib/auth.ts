import { getSupabase } from './supabase';
import type { Tables } from '@/integrations/supabase/types';

export type Profile = Tables<'perfiles'>;
export function isAdministrator(role: Profile['rol'] | undefined) {
  return role === 'administrador';
}
export function signupMetadata(nombre: string) {
  return { nombre: nombre.trim() };
}
export async function readIdentity() {
  const supabase = getSupabase();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  const { data: profile, error: profileError } = await supabase.from('perfiles')
    .select('id, nombre, rol, creado_en').eq('id', data.user.id).single();
  if (profileError || !profile) throw new Error('No se pudo cargar tu perfil. Intenta de nuevo.');
  return { user: data.user, profile };
}
