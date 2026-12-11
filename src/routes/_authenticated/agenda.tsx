import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { CalendarDays, Plus, UserPlus, Camera, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Metrics, ModuleError, ErrorNotice } from "@/components/graduify/groups-ui";
import {
  OperationDialog,
  SessionStateBadge,
  type OperationKind,
} from "@/components/graduify/schedule-ui";
import { operationsKey, operationsQuery } from "@/lib/schedule-queries";
import { changeSessionState } from "@/lib/schedule.functions";
import {
  groupLabel,
  groupSessionsByDay,
  pastSessions,
  scheduleStats,
  sessionStateLabel,
  sessionStates,
  timeLabel,
  upcomingSessions,
  type SessionRow,
  type SessionState,
} from "@/lib/schedule-model";
import { dateLabel } from "@/lib/group-model";

export const Route = createFileRoute("/_authenticated/agenda")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(operationsQuery());
  },
  errorComponent: ModuleError,
  head: () => ({
    meta: [
      { title: "Agenda | Graduify" },
      {
        name: "description",
        content: "Sesiones de fotografía agendadas por grupo y fotógrafo en Graduify.",
      },
      { property: "og:title", content: "Agenda | Graduify" },
      {
        property: "og:description",
        content: "Sesiones de fotografía agendadas por grupo y fotógrafo en Graduify.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(operationsQuery());
  const [dialog, setDialog] = useState<OperationKind | null>(null);
  const [error, setError] = useState<string | null>(null);

  const upcoming = upcomingSessions(data.sessions);
  const past = pastSessions(data.sessions);
  const stats = scheduleStats(data.sessions);

  return (
    <section className="module-section">
      <div className="module-heading">
        <div>
          <div className="flex items-center gap-3">
            <CalendarDays className="size-7 text-primary" />
            <h1 className="text-3xl font-semibold">Agenda</h1>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {data.sessions.length} sesiones · {data.photographers.filter((p) => p.activo).length}{" "}
            fotógrafos activos
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="min-h-11" onClick={() => setDialog("photographer")}>
            <UserPlus />
            Nuevo fotógrafo
          </Button>
          <Button className="min-h-11" onClick={() => setDialog("session")}>
            <Plus />
            Agendar sesión
          </Button>
        </div>
      </div>

      <Metrics
        items={[
          { label: "Sesiones próximas", value: stats.upcoming },
          { label: "Sesiones hoy", value: stats.today },
          { label: "Falta confirmar", value: stats.unconfirmed },
        ]}
      />

      {error !== null && (
        <div className="mb-6">
          <ErrorNotice message={error} />
        </div>
      )}

      <h2 className="mb-5 text-xl font-semibold">Próximas sesiones</h2>
      {upcoming.length === 0 ? (
        <div className="py-14 text-center">
          <CalendarDays className="mx-auto mb-4 size-10 text-muted-foreground" />
          <p className="text-lg font-medium">No hay sesiones programadas</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Agenda la primera sesión para que aparezca aquí.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {groupSessionsByDay(upcoming).map((day) => (
            <div key={day.fecha}>
              <h3 className="mb-3 font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {dateLabel(day.fecha)}
              </h3>
              <div className="record-list">
                {day.items.map((session) => (
                  <SessionRowView key={session.id} session={session} onError={setError} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {past.length > 0 && (
        <>
          <h2 className="mb-5 mt-12 text-xl font-semibold">
            Historial <span className="text-muted-foreground">({past.length})</span>
          </h2>
          <div className="record-list">
            {past.map((session) => (
              <SessionRowView key={session.id} session={session} onError={setError} />
            ))}
          </div>
        </>
      )}

      <OperationDialog
        kind={dialog === "photographer" ? "photographer" : "session"}
        groups={data.groups}
        photographers={data.photographers}
        open={dialog !== null}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
      />
    </section>
  );
}

function SessionRowView({
  session,
  onError,
}: {
  session: SessionRow;
  onError: (message: string | null) => void;
}) {
  const queryClient = useQueryClient();
  const change = useServerFn(changeSessionState);
  const mutation = useMutation({
    mutationFn: async (estado: SessionState) => {
      const response = await change({ data: { id: session.id, estado } });
      if (response.error !== null) throw new Error(response.error);
      return response.data;
    },
    onSuccess: async () => {
      onError(null);
      await queryClient.invalidateQueries({ queryKey: operationsKey });
    },
    onError: (err) => onError(err.message),
  });

  return (
    <div className="session-row">
      <div className="min-w-0">
        <p className="break-words font-semibold">{groupLabel(session.grupo)}</p>
        <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
          <Camera className="size-4 shrink-0" />
          {session.fotografo?.nombre ?? "Sin fotógrafo"}
        </p>
      </div>
      <p className="flex items-center gap-2 text-sm tabular-nums text-muted-foreground">
        <Clock className="size-4 shrink-0" />
        {timeLabel(session.hora)}
      </p>
      <SessionStateBadge state={session.estado} />
      <select
        aria-label={`Estado de la sesión de ${groupLabel(session.grupo)}`}
        className="form-select w-auto"
        value={session.estado}
        disabled={mutation.isPending}
        onChange={(e) => mutation.mutate(e.target.value as SessionState)}
      >
        {sessionStates.map((s) => (
          <option key={s} value={s}>
            {sessionStateLabel(s)}
          </option>
        ))}
      </select>
    </div>
  );
}
