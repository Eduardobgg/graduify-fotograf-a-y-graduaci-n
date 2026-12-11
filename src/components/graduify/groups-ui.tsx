import { useState, type ReactNode, type FormEvent } from 'react';
import { useMutation, useQueryClient, useQueryErrorResetBoundary } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { AlertTriangle, ArrowLeft, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { createGroup, createSchool, registerPayment } from '@/lib/groups.functions';
import { unwrap } from '@/lib/group-queries';
import { dateLabel, money, localToday, paymentTypes, type School, type GroupState, type PaymentType } from '@/lib/group-model';
export function ModuleError({ error }: ErrorComponentProps) {
  const router = useRouter(); const boundary = useQueryErrorResetBoundary();
  return <section className="module-section"><ErrorNotice message={error instanceof Error ? error.message : String(error)} /><Button className="mt-4 min-h-11" variant="outline" onClick={() => { boundary.reset(); void router.invalidate(); }}>Intentar de nuevo</Button></section>;
}
export function ModuleNotFound() { return <section className="module-section"><h1 className="text-2xl font-semibold">Grupo no encontrado</h1><Button asChild variant="outline" className="mt-5 min-h-11"><Link to="/grupos"><ArrowLeft />Volver a Grupos</Link></Button></section>; }
export function ErrorNotice({ message }: { message: string }) { return <div role="alert" className="notice"><AlertTriangle className="size-5 shrink-0" /><p className="min-w-0 break-words">{message}</p></div>; }
export function StateBadge({ state }: { state: GroupState }) { return <span className={`state-badge state-${state}`}>{state.charAt(0).toUpperCase()+state.slice(1)}</span>; }
export function Metrics({ items }: { items: { label: string; value: string | number }[] }) {
  return <dl className="metrics-grid">{items.map(item => <div key={item.label} className="metric"><dt className="text-sm text-muted-foreground">{item.label}</dt><dd className="mt-2 break-words font-display text-2xl font-semibold xl:text-3xl">{item.value}</dd></div>)}</dl>;
}
export function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="flex min-w-0 flex-col gap-2 text-sm font-medium">{label}{children}</label>; }
export function DateText({ value }: { value: string | null }) { return <span>{dateLabel(value)}</span>; }
export function Amount({ value }: { value: number }) { return <span className="tabular-nums">{money(value)}</span>; }
export function EntryDialog({ kind, schools = [], groupId, open, onOpenChange }: { kind: 'school' | 'group' | 'payment'; schools?: School[]; groupId?: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent aria-describedby={undefined} className="max-h-[90svh] w-[calc(100%_-_2rem)] overflow-y-auto rounded-lg bg-card"><DialogTitle className="pr-10 font-display text-xl tracking-normal">{kind === 'school' ? 'Nueva escuela' : kind === 'group' ? 'Nuevo grupo' : 'Registrar pago'}</DialogTitle>{open && <EntryForm kind={kind} schools={schools} {...(groupId ? { groupId } : {})} onClose={() => onOpenChange(false)} />}</DialogContent></Dialog>;
}
function EntryForm({ kind, schools, groupId, onClose }: { kind: 'school' | 'group' | 'payment'; schools: School[]; groupId?: string; onClose: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const schoolFn = useServerFn(createSchool); const groupFn = useServerFn(createGroup); const paymentFn = useServerFn(registerPayment);
  const mutation = useMutation({ mutationFn: async (form: FormData) => {
    const text = (name: string) => String(form.get(name) ?? '');
    if (kind === 'school') return unwrap(await schoolFn({ data: { nombre: text('nombre'), contacto: text('contacto'), telefono: text('telefono') } }));
    if (kind === 'group') return unwrap(await groupFn({ data: { escuela_id: text('escuela_id'), nombre: text('nombre'), num_alumnos: Number(text('num_alumnos')), fecha_evento: text('fecha_evento') } }));
    const tipo = text('tipo');
    if (!groupId || !paymentTypes.includes(tipo as PaymentType)) throw new Error('Selecciona un tipo de pago.');
    return unwrap(await paymentFn({ data: { grupo_id: groupId, monto: Number(text('monto')), fecha: text('fecha'), tipo: tipo as PaymentType, nota: text('nota') } }));
  }, onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['graduify-groups'] }); onClose(); }, onError: err => setError(err.message) });
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setError(null); mutation.mutate(new FormData(event.currentTarget)); }
  return <form onSubmit={submit} className="flex flex-col gap-4">
    <fieldset disabled={mutation.isPending} className="flex min-w-0 flex-col gap-4">
    {kind === 'group' && <Field label="Escuela"><select required name="escuela_id" defaultValue="" className="form-select"><option value="" disabled>Selecciona una escuela</option>{schools.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}</select></Field>}
    {kind !== 'payment' && <Field label={kind === 'school' ? 'Nombre de la escuela' : 'Nombre del grupo'}><Input autoFocus name="nombre" required className="min-h-11" /></Field>}
    {kind === 'school' && <><Field label="Contacto"><Input name="contacto" className="min-h-11" /></Field><Field label="Teléfono"><Input name="telefono" type="tel" className="min-h-11" /></Field></>}
    {kind === 'group' && <><Field label="Número de alumnos"><Input name="num_alumnos" required type="number" min="1" step="1" className="min-h-11" /></Field><Field label="Fecha del evento"><Input name="fecha_evento" type="date" className="min-h-11" /></Field></>}
    {kind === 'payment' && <><Field label="Monto"><Input autoFocus name="monto" type="number" min="0.01" step="0.01" required className="min-h-11" /></Field><Field label="Fecha"><Input name="fecha" type="date" required defaultValue={localToday()} className="min-h-11" /></Field><Field label="Tipo"><select name="tipo" defaultValue="anticipo" className="form-select">{paymentTypes.map(t => <option key={t} value={t}>{t === 'liquidacion' ? 'Liquidación' : t === 'anticipo' ? 'Anticipo' : 'Abono'}</option>)}</select></Field><Field label="Nota (opcional)"><Input name="nota" className="min-h-11" /></Field></>}
    </fieldset>
    {error !== null && <ErrorNotice message={error} />}
    <div className="mt-2 flex justify-end gap-2"><Button variant="outline" type="button" className="min-h-11" disabled={mutation.isPending} onClick={onClose}>Cancelar</Button><Button type="submit" className="min-h-11" disabled={mutation.isPending || (kind === 'group' && schools.length === 0)}><Save />{mutation.isPending ? 'Guardando…' : 'Guardar'}</Button></div>
  </form>;
}
