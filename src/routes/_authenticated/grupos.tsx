import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { z } from 'zod';
import { Plus, School, Search, ChevronRight, UsersRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { groupsQuery } from '@/lib/group-queries';
import { dateLabel, money } from '@/lib/group-model';
import { EntryDialog, StateBadge, ModuleError, ModuleNotFound } from '@/components/graduify/groups-ui';
export const Route = createFileRoute('/_authenticated/grupos')({
  validateSearch: z.object({ q: z.string().optional().default('') }),
  loader: async ({ context }) => { await context.queryClient.ensureQueryData(groupsQuery()); },
  head: () => ({ meta: [{ title: 'Grupos | Graduify' }, { name: 'description', content: 'Escuelas, grupos de graduación y saldos pendientes en Graduify.' }, { property: 'og:title', content: 'Grupos | Graduify' }, { property: 'og:description', content: 'Escuelas, grupos de graduación y saldos pendientes en Graduify.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  errorComponent: ModuleError, notFoundComponent: ModuleNotFound, component: Page,
});
function Page() {
  const { data } = useSuspenseQuery(groupsQuery()); const { q } = Route.useSearch(); const navigate = Route.useNavigate();
  const [dialog, setDialog] = useState<'school' | 'group' | null>(null);
  const term = q.toLocaleLowerCase('es-MX');
  const groups = data.groups.filter(g => `${g.nombre} ${g.escuela?.nombre ?? ''}`.toLocaleLowerCase('es-MX').includes(term));
  return <section className="module-section"><div className="module-heading"><div><div className="flex items-center gap-3"><UsersRound className="size-7 text-primary" /><h1 className="text-3xl font-semibold">Grupos</h1></div><p className="mt-2 text-sm text-muted-foreground">{data.groups.length} grupos · {data.schools.length} escuelas</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" className="min-h-11" onClick={() => setDialog('school')}><School />Nueva escuela</Button><Button className="min-h-11" onClick={() => setDialog('group')}><Plus />Nuevo grupo</Button></div></div>
  <div className="relative mb-6 max-w-lg"><Search className="pointer-events-none absolute left-3 top-3.5 size-5 text-muted-foreground" /><Input aria-label="Buscar por grupo o escuela" placeholder="Buscar grupo o escuela" className="min-h-11 bg-card pl-10" value={q} onChange={e => void navigate({ search: { q: e.target.value }, replace: true })} /></div>
  {groups.length === 0 ? <div className="py-14 text-center"><UsersRound className="mx-auto mb-4 size-10 text-muted-foreground" /><h2 className="text-xl font-medium">{q ? 'No se encontraron grupos' : 'No hay grupos registrados'}</h2></div> : <div className="record-list"><div className="group-table-head"><span>Grupo y escuela</span><span>Alumnos</span><span>Evento</span><span>Estado</span><span className="text-right">Saldo pendiente</span><span /></div>{groups.map(g => <Button asChild variant="ghost" className="group-row" key={g.id}><Link to="/grupos/$groupId" params={{ groupId: g.id }}><div className="min-w-0"><p className="break-words font-semibold">{g.nombre}</p><p className="mt-1 break-words text-sm text-muted-foreground">{g.escuela?.nombre ?? 'Sin escuela'}</p></div><span className="text-sm text-muted-foreground">{g.num_alumnos}<span className="lg:hidden"> alumnos</span></span><span className="text-sm text-muted-foreground">{dateLabel(g.fecha_evento)}</span><StateBadge state={g.estado} /><span className="font-semibold tabular-nums text-primary lg:text-right">{money(g.saldo)}</span><ChevronRight className="size-5 text-muted-foreground" /></Link></Button>)}</div>}
  <EntryDialog kind={dialog === 'school' ? 'school' : 'group'} schools={data.schools} open={dialog !== null} onOpenChange={open => { if (!open) setDialog(null); }} />
  </section>;
}
