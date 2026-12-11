import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from '@tanstack/react-query';
import { Wallet, ChevronRight, CircleCheck } from "lucide-react";
import { Button } from '@/components/ui/button';
import { groupsQuery } from '@/lib/group-queries';
import { collectionStats, pendingGroups, money, paymentProgress } from '@/lib/group-model';
import { Metrics, ModuleError, ModuleNotFound } from '@/components/graduify/groups-ui';

export const Route = createFileRoute("/_authenticated/pagos")({
  loader: async ({ context }) => { await context.queryClient.ensureQueryData(groupsQuery()); },
  errorComponent: ModuleError,
  notFoundComponent: ModuleNotFound,
  head: () => ({
    meta: [
      { title: "Pagos | Graduify" },
      { name: "description", content: "Saldos pendientes, avances de pago y total por cobrar en Graduify." },
      { property: "og:title", content: "Pagos | Graduify" },
      { property: "og:description", content: "Saldos pendientes, avances de pago y total por cobrar en Graduify." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(groupsQuery());
  const groups = pendingGroups(data.groups); const stats = collectionStats(data.groups);
  return <section className="module-section"><div className="module-heading"><div className="flex items-center gap-3"><Wallet className="size-7 text-primary" /><h1 className="text-3xl font-semibold">Pagos</h1></div></div>
    <Metrics items={[{ label: 'Total por cobrar', value: money(stats.total) }, { label: 'Grupos con saldo', value: stats.count }, { label: 'Grupos sin anticipo', value: stats.withoutAdvance }]} />
    <h2 className="mb-5 text-xl font-semibold">Saldos pendientes</h2>
    {groups.length === 0 ? <div className="py-14 text-center"><CircleCheck className="mx-auto mb-4 size-10 text-primary" /><p className="text-lg font-medium">No hay saldos pendientes</p></div> : <div className="record-list"><div className="payment-table-head"><span>Grupo y escuela</span><span>Total</span><span>Pagado</span><span>Saldo</span><span>Avance</span><span /></div>{groups.map(g => { const progress = paymentProgress(g.total, g.pagado); return <Button asChild variant="ghost" className="payment-row" key={g.id}><Link to="/grupos/$groupId" params={{ groupId: g.id }}><div className="min-w-0"><p className="break-words font-semibold">{g.nombre}</p><p className="mt-1 break-words text-sm text-muted-foreground">{g.escuela?.nombre ?? 'Sin escuela'}</p></div><div className="min-w-0"><span className="mobile-value-label">Total</span><span className="tabular-nums">{money(g.total)}</span></div><div className="min-w-0"><span className="mobile-value-label">Pagado</span><span className="tabular-nums">{money(g.pagado)}</span></div><div className="min-w-0 font-semibold text-primary"><span className="mobile-value-label">Saldo</span><span className="tabular-nums">{money(g.saldo)}</span></div><div className="payment-progress"><progress aria-label={`Porcentaje pagado de ${g.nombre}`} max={100} value={progress} /><span className="text-xs tabular-nums text-muted-foreground">{Math.round(progress)}%</span></div><ChevronRight className="size-5 text-muted-foreground" /></Link></Button>; })}</div>}
  </section>;
}
