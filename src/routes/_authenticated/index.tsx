import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  House,
  Wallet,
  CalendarDays,
  ChevronRight,
  Camera,
  Clock,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Metrics, ModuleError } from "@/components/graduify/groups-ui";
import { SessionStateBadge } from "@/components/graduify/schedule-ui";
import { groupsQuery } from "@/lib/group-queries";
import { operationsQuery } from "@/lib/schedule-queries";
import { collectionStats, dateLabel, money, pendingGroups } from "@/lib/group-model";
import { groupLabel, timeLabel, upcomingSessions } from "@/lib/schedule-model";

export const Route = createFileRoute("/_authenticated/")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(groupsQuery()),
      context.queryClient.ensureQueryData(operationsQuery()),
    ]);
  },
  errorComponent: ModuleError,
  head: () => ({
    meta: [
      { title: "Inicio | Graduify" },
      {
        name: "description",
        content: "Resumen de cobranza, sesiones próximas y grupos sin anticipo en Graduify.",
      },
      { property: "og:title", content: "Inicio | Graduify" },
      {
        property: "og:description",
        content: "Resumen de cobranza, sesiones próximas y grupos sin anticipo en Graduify.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { data: groupData } = useSuspenseQuery(groupsQuery());
  const { data: operations } = useSuspenseQuery(operationsQuery());

  const stats = collectionStats(groupData.groups);
  const pending = pendingGroups(groupData.groups).slice(0, 5);
  const sessions = upcomingSessions(operations.sessions).slice(0, 5);
  const withoutAdvance = groupData.groups.filter((g) => g.saldo > 0 && g.pagos.length === 0);

  return (
    <section className="module-section">
      <div className="module-heading">
        <div>
          <div className="flex items-center gap-3">
            <House className="size-7 text-primary" />
            <h1 className="text-3xl font-semibold">Inicio</h1>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Resumen de la operación de Graduify</p>
        </div>
      </div>

      <Metrics
        items={[
          { label: "Total por cobrar", value: money(stats.total) },
          { label: "Grupos con saldo", value: stats.count },
          { label: "Sesiones próximas", value: sessions.length },
        ]}
      />

      {withoutAdvance.length > 0 && (
        <div role="alert" className="notice mb-10">
          <TriangleAlert className="size-5 shrink-0" />
          <p className="min-w-0 break-words">
            {withoutAdvance.length === 1
              ? "Hay 1 grupo con saldo y sin ningún anticipo registrado. No se puede confirmar su fecha de sesión."
              : `Hay ${withoutAdvance.length} grupos con saldo y sin ningún anticipo registrado. No se puede confirmar su fecha de sesión.`}
          </p>
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <Wallet className="size-5 text-primary" />
              Saldos pendientes
            </h2>
            <Button asChild variant="ghost" className="min-h-11">
              <Link to="/pagos">
                Ver todos
                <ChevronRight />
              </Link>
            </Button>
          </div>
          {pending.length === 0 ? (
            <p className="border-t py-10 text-center text-muted-foreground">
              No hay saldos pendientes.
            </p>
          ) : (
            <ul className="record-list">
              {pending.map((group) => (
                <li key={group.id}>
                  <Button asChild variant="ghost" className="summary-row">
                    <Link to="/grupos/$groupId" params={{ groupId: group.id }}>
                      <div className="min-w-0">
                        <p className="break-words font-semibold">{group.nombre}</p>
                        <p className="mt-1 break-words text-sm text-muted-foreground">
                          {group.escuela?.nombre ?? "Sin escuela"}
                        </p>
                      </div>
                      <span className="font-semibold tabular-nums text-primary">
                        {money(group.saldo)}
                      </span>
                      <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <CalendarDays className="size-5 text-primary" />
              Sesiones próximas
            </h2>
            <Button asChild variant="ghost" className="min-h-11">
              <Link to="/agenda">
                Ver agenda
                <ChevronRight />
              </Link>
            </Button>
          </div>
          {sessions.length === 0 ? (
            <p className="border-t py-10 text-center text-muted-foreground">
              No hay sesiones programadas.
            </p>
          ) : (
            <ul className="record-list">
              {sessions.map((session) => (
                <li key={session.id} className="summary-row">
                  <div className="min-w-0">
                    <p className="break-words font-semibold">{groupLabel(session.grupo)}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-2">
                        <CalendarDays className="size-4 shrink-0" />
                        {dateLabel(session.fecha)}
                      </span>
                      <span className="flex items-center gap-2">
                        <Clock className="size-4 shrink-0" />
                        {timeLabel(session.hora)}
                      </span>
                      <span className="flex items-center gap-2">
                        <Camera className="size-4 shrink-0" />
                        {session.fotografo?.nombre ?? "Sin fotógrafo"}
                      </span>
                    </p>
                  </div>
                  <SessionStateBadge state={session.estado} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
