import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { ArrowLeft, Plus, Phone, School, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { groupsQuery, unwrap } from '@/lib/group-queries';
import { changeGroupState } from '@/lib/groups.functions';
import { groupStates, dateLabel, money, needsAdvanceNotice, type GroupState } from '@/lib/group-model';
import { EntryDialog, StateBadge, Metrics, ErrorNotice, ModuleError, ModuleNotFound } from '@/components/graduify/groups-ui';
import { QuoteSection } from '@/components/graduify/quote-ui';
import { catalogQuery } from '@/lib/quote-queries';
export const Route = createFileRoute('/_authenticated/grupos_/$groupId')({
  loader: async ({ context, params }) => { const [data] = await Promise.all([context.queryClient.ensureQueryData(groupsQuery()), context.queryClient.ensureQueryData(catalogQuery())]); if (!data.groups.some(g => g.id === params.groupId)) throw notFound(); },
  head: () => ({ meta: [{ title: 'Ficha de grupo | Graduify' }, { name: 'description', content: 'Consulta cotizaciones, pagos y saldo del grupo en Graduify.' }, { property: 'og:title', content: 'Ficha de grupo | Graduify' }, { property: 'og:description', content: 'Consulta cotizaciones, pagos y saldo del grupo en Graduify.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  errorComponent: ModuleError, notFoundComponent: ModuleNotFound, component: Page,
});
function Page() {
  const { groupId } = Route.useParams(); const { data } = useSuspenseQuery(groupsQuery()); const { data: catalog } = useSuspenseQuery(catalogQuery());
  const group = data.groups.find(g => g.id === groupId); const [open, setOpen] = useState(false);
  const queryClient = useQueryClient(); const change = useServerFn(changeGroupState);
  const mutation = useMutation({ mutationFn: async (estado: GroupState) => unwrap(await change({ data: { id: groupId, estado } })), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['graduify-groups'] }); } });
  if (!group) return <ModuleNotFound />;
  return <section className="module-section"><Button asChild variant="ghost" className="mb-5 min-h-11 -ml-3"><Link to="/grupos"><ArrowLeft />Grupos</Link></Button><div className="module-heading"><div className="min-w-0"><h1 className="break-words text-3xl font-semibold">{group.nombre}</h1><div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground"><span className="flex items-center gap-2"><School className="size-4 shrink-0" />{group.escuela?.nombre}</span><span className="flex items-center gap-2"><UserRound className="size-4 shrink-0" />{group.escuela?.contacto || 'Sin contacto'}</span><span className="flex items-center gap-2"><Phone className="size-4 shrink-0" />{group.escuela?.telefono || 'Sin teléfono'}</span></div><p className="mt-3 text-sm text-muted-foreground">{group.num_alumnos} alumnos · Evento: {dateLabel(group.fecha_evento)}</p></div><div className="flex flex-wrap items-center gap-3"><StateBadge state={group.estado} /><select aria-label="Estado del grupo" className="form-select w-auto" value={group.estado} disabled={mutation.isPending} onChange={e => mutation.mutate(e.target.value as GroupState)}>{groupStates.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}</select></div></div>
  {mutation.isError && <div className="mb-6"><ErrorNotice message={mutation.error.message} /></div>}
  <Metrics items={[{ label: 'Total cotizado', value: money(group.total) }, { label: 'Total pagado', value: money(group.pagado) }, { label: 'Saldo pendiente', value: money(group.saldo) }]} />
  {needsAdvanceNotice(group.pagos) && <div className="mb-8"><ErrorNotice message="Este grupo no tiene anticipo registrado. No se puede confirmar la fecha de su sesión." /></div>}
  <QuoteSection quotes={catalog.quotes} services={catalog.services} groupId={group.id} students={group.num_alumnos} />
  <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Pagos <span className="text-muted-foreground">({group.pagos.length})</span></h2><Button className="min-h-11" onClick={() => setOpen(true)}><Plus />Registrar pago</Button></div>
  {group.pagos.length === 0 ? <p className="border-t py-10 text-center text-muted-foreground">No hay pagos registrados.</p> : <ul className="record-list">{group.pagos.map(p => <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-5 last:border-0"><div><p className="font-medium">{p.tipo === 'liquidacion' ? 'Liquidación' : p.tipo === 'anticipo' ? 'Anticipo' : 'Abono'}</p><p className="mt-1 text-sm text-muted-foreground">{dateLabel(p.fecha)}</p>{p.nota && <p className="mt-2 break-words text-sm text-muted-foreground">{p.nota}</p>}</div><span className="font-semibold tabular-nums">{money(Number(p.monto))}</span></li>)}</ul>}
  <EntryDialog kind="payment" groupId={group.id} open={open} onOpenChange={setOpen} /></section>;
}
