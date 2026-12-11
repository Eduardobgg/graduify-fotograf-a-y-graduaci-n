import { createServerFn } from '@tanstack/react-start';
import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { attachModuleAuth } from './module-auth';
import { groupPayload, paymentPayload, quotedTotal, paymentTotal, recentPayments, groupStates, paymentTypes, type School, type Group, type Payment, type Quote, type ModuleData } from './group-model';
type Table<Row> = { Row: Row; Insert: Partial<Row>; Update: Partial<Row>; Relationships: [] };
type ModuleDatabase = { public: { Tables: { escuelas: Table<School>; grupos: Table<Group>; pagos: Table<Payment>; cotizaciones: Table<Quote> }; Views: Record<string, never>; Functions: { saldo_grupo: { Args: { p_grupo_id: string }; Returns: number } }; Enums: Record<string, never>; CompositeTypes: Record<string, never> } };
function moduleClient(client: unknown) { return client as SupabaseClient<ModuleDatabase>; }
async function allRows<T>(fetchPage: (start: number, end: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>) {
  const result: T[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await fetchPage(offset, offset + 499);
    if (error) throw new Error(error.message);
    const rows = data ?? []; result.push(...rows);
    if (rows.length < 500) return result;
  }
}
async function result<T>(fn: () => Promise<T>) { try { return { data: await fn(), error: null }; } catch (error) { return { data: null, error: error instanceof Error ? error.message : String(error) }; } }
export const loadGroups = createServerFn({ method: 'POST' }).middleware([attachModuleAuth, requireSupabaseAuth]).handler(async ({ context }) => result<ModuleData>(async () => {
  const db = moduleClient(context.supabase);
  const [schools, groups, payments, quotes] = await Promise.all([
    allRows<School>((a,b) => db.from('escuelas').select('*').order('nombre').order('id').range(a,b)),
    allRows<Group>((a,b) => db.from('grupos').select('*').order('creado_en', { ascending: false }).order('id').range(a,b)),
    allRows<Payment>((a,b) => db.from('pagos').select('id,grupo_id,monto,fecha,tipo,nota,creado_en').order('fecha', { ascending: false }).order('creado_en', { ascending: false }).order('id').range(a,b)),
    allRows<Quote>((a,b) => db.from('cotizaciones').select('*').order('id').range(a,b)),
  ]);
  // RPC is the database authority for balances; limit concurrent requests.
  const summaries: ModuleData['groups'] = [];
  for (let offset = 0; offset < groups.length; offset += 8) {
    summaries.push(...await Promise.all(groups.slice(offset,offset+8).map(async group => {
      const { data, error } = await db.rpc('saldo_grupo', { p_grupo_id: group.id });
      if (error) throw new Error(error.message);
      const pagos = recentPayments(payments.filter(p => p.grupo_id === group.id));
      return { ...group, escuela: schools.find(s => s.id === group.escuela_id) ?? null, total: quotedTotal(quotes.filter(q => q.grupo_id === group.id)), pagado: paymentTotal(pagos), saldo: Number(data ?? 0), pagos };
    })));
  }
  return { schools, groups: summaries };
}));
export const createSchool = createServerFn({ method: 'POST' }).middleware([attachModuleAuth, requireSupabaseAuth])
.inputValidator(z.object({ nombre: z.string().trim().min(1), contacto: z.string(), telefono: z.string() }))
.handler(async ({ context, data }) => result(async () => {
  const { data: saved, error } = await moduleClient(context.supabase).from('escuelas').insert({ nombre: data.nombre, contacto: data.contacto.trim() || null, telefono: data.telefono.trim() || null }).select().single();
  if (error) throw new Error(error.message); return saved;
}));
export const createGroup = createServerFn({ method: 'POST' }).middleware([attachModuleAuth, requireSupabaseAuth])
.inputValidator(z.object({ escuela_id: z.uuid(), nombre: z.string().trim().min(1), num_alumnos: z.number().int().positive(), fecha_evento: z.string() }))
.handler(async ({ context, data }) => result(async () => {
  const { data: saved, error } = await moduleClient(context.supabase).from('grupos').insert(groupPayload(data)).select().single();
  if (error) throw new Error(error.message); return saved;
}));
export const registerPayment = createServerFn({ method: 'POST' }).middleware([attachModuleAuth, requireSupabaseAuth])
.inputValidator(z.object({ grupo_id: z.uuid(), monto: z.number().positive(), fecha: z.string().min(1), tipo: z.enum(paymentTypes), nota: z.string() }))
.handler(async ({ context, data }) => result(async () => {
  const { data: saved, error } = await moduleClient(context.supabase).from('pagos').insert(paymentPayload(data)).select('id,grupo_id,monto,fecha,tipo,nota,creado_en').single();
  if (error) throw new Error(error.message); return saved;
}));
export const changeGroupState = createServerFn({ method: 'POST' }).middleware([attachModuleAuth, requireSupabaseAuth])
.inputValidator(z.object({ id: z.uuid(), estado: z.enum(groupStates) }))
.handler(async ({ context, data }) => result(async () => {
  const { data: saved, error } = await moduleClient(context.supabase).from('grupos').update({ estado: data.estado }).eq('id', data.id).select().single();
  if (error) throw new Error(error.message); return saved;
}));
