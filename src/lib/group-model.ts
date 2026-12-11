export const groupStates = ['prospecto', 'cotizado', 'confirmado', 'entregado', 'cancelado'] as const;
export const paymentTypes = ['anticipo', 'abono', 'liquidacion'] as const;
export type GroupState = typeof groupStates[number];
export type PaymentType = typeof paymentTypes[number];
export type School = { id: string; nombre: string; contacto: string | null; telefono: string | null; creado_en: string };
export type Group = { id: string; escuela_id: string; nombre: string; num_alumnos: number; fecha_evento: string | null; estado: GroupState; creado_en: string };
export type Payment = { id: string; grupo_id: string; monto: number; fecha: string; tipo: PaymentType; nota: string | null; creado_en: string };
export type Quote = { id: string; grupo_id: string; total: number; estado: string; creada_en: string };
export type GroupSummary = Group & { escuela: School | null; total: number; pagado: number; saldo: number; pagos: Payment[] };
export type ModuleData = { schools: School[]; groups: GroupSummary[] };
export function quotedTotal(quotes: Quote[]) { return Math.max(0, ...quotes.filter(q => q.estado === 'aceptada').map(q => Number(q.total))); }
export function paymentTotal(payments: Payment[]) { return payments.reduce((sum, p) => sum + Number(p.monto), 0); }
export function recentPayments(payments: Payment[]) { return [...payments].sort((a,b) => b.fecha.localeCompare(a.fecha) || b.creado_en.localeCompare(a.creado_en)); }
export function pendingGroups(groups: GroupSummary[]) { return groups.filter(g => g.saldo > 0).sort((a,b) => b.saldo - a.saldo); }
export function collectionStats(groups: GroupSummary[]) {
  const pending = pendingGroups(groups);
  return { total: pending.reduce((sum,g) => sum + g.saldo, 0), count: pending.length, withoutAdvance: pending.filter(g => !g.pagos.some(p => p.tipo === 'anticipo')).length };
}
export function paymentProgress(total: number, paid: number) { return total > 0 ? Math.max(0, Math.min(100, paid / total * 100)) : 0; }
export function needsAdvanceNotice(payments: Payment[]) { return payments.length === 0; }
export function money(value: number) { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value); }
export function dateLabel(value: string | null) { return value ? new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${value}T12:00:00`)) : 'Sin fecha'; }
export function localToday() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
export function groupPayload(input: { escuela_id: string; nombre: string; num_alumnos: number; fecha_evento: string }) { return { ...input, nombre: input.nombre.trim(), fecha_evento: input.fecha_evento || null, estado: 'prospecto' as const }; }
export function paymentPayload(input: { grupo_id: string; monto: number; fecha: string; tipo: PaymentType; nota: string }) { return { grupo_id: input.grupo_id, monto: input.monto, fecha: input.fecha, tipo: input.tipo, nota: input.nota.trim() || null }; }
