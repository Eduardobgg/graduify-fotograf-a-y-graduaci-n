import { getSupabase } from './supabase';
import type { Profile } from './auth';

export async function verifyAdministrator() {
  const supabase = getSupabase();
  const { data: identity, error: authError } = await supabase.auth.getUser();
  if (authError || !identity.user) throw new Error('Inicia sesión para continuar.');
  const { data, error } = await supabase.rpc('es_admin');
  if (error || data !== true) throw new Error('Solo el administrador puede acceder a Usuarios.');
}
export async function listProfiles(page: number) {
  await verifyAdministrator();
  const { data, error, count } = await getSupabase().from('perfiles')
    .select('id, nombre, rol, creado_en', { count: 'exact' })
    .order('creado_en', { ascending: false }).order('id').range(page * 25, page * 25 + 24);
  if (error) throw new Error('No se pudieron cargar los usuarios. Intenta de nuevo.');
  return { profiles: data ?? [], count: count ?? 0 };
}
export async function updateProfileRole(id: string, role: Profile['rol']) {
  if (role !== 'administrador' && role !== 'vendedor') throw new Error('Rol no válido.');
  await verifyAdministrator();
  // RLS validates the current caller again at the database, including direct API requests.
  const { data, error } = await getSupabase().from('perfiles').update({ rol: role })
    .eq('id', id).select('id, nombre, rol, creado_en').single();
  if (error || !data) throw new Error('No se pudo cambiar el rol. Intenta de nuevo.');
  return data;
}
