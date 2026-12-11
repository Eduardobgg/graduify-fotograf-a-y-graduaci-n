import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { GraduationCap, Plus, PackagePlus, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Metrics, ModuleError, ErrorNotice } from "@/components/graduify/groups-ui";
import {
  OperationDialog,
  ReleaseButton,
  type OperationKind,
} from "@/components/graduify/schedule-ui";
import { operationsQuery } from "@/lib/schedule-queries";
import { groupLabel, gownStats, sortGowns, type GownRow } from "@/lib/schedule-model";
import { dateLabel } from "@/lib/group-model";

export const Route = createFileRoute("/_authenticated/togas")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(operationsQuery());
  },
  errorComponent: ModuleError,
  head: () => ({
    meta: [
      { title: "Togas | Graduify" },
      {
        name: "description",
        content:
          "Inventario de togas por talla y color, con las togas apartadas por grupo en Graduify.",
      },
      { property: "og:title", content: "Togas | Graduify" },
      {
        property: "og:description",
        content:
          "Inventario de togas por talla y color, con las togas apartadas por grupo en Graduify.",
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
  const [gownId, setGownId] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const gowns = sortGowns(data.gowns);
  const stats = gownStats(gowns);

  function openReservation(id?: string) {
    setGownId(id);
    setDialog("reservation");
  }

  return (
    <section className="module-section">
      <div className="module-heading">
        <div>
          <div className="flex items-center gap-3">
            <GraduationCap className="size-7 text-primary" />
            <h1 className="text-3xl font-semibold">Togas</h1>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {stats.sizes} combinaciones de talla y color
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="min-h-11" onClick={() => setDialog("gown")}>
            <PackagePlus />
            Agregar togas
          </Button>
          <Button className="min-h-11" onClick={() => openReservation(undefined)}>
            <Plus />
            Apartar togas
          </Button>
        </div>
      </div>

      <Metrics
        items={[
          { label: "Togas en inventario", value: stats.total },
          { label: "Togas apartadas", value: stats.reserved },
          { label: "Tallas registradas", value: stats.sizes },
        ]}
      />

      {error !== null && (
        <div className="mb-6">
          <ErrorNotice message={error} />
        </div>
      )}

      {gowns.length === 0 ? (
        <div className="py-14 text-center">
          <GraduationCap className="mx-auto mb-4 size-10 text-muted-foreground" />
          <p className="text-lg font-medium">No hay togas en el inventario</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Agrega una talla y un color para empezar a apartarlas.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {gowns.map((gown) => (
            <GownCard
              key={gown.id}
              gown={gown}
              onReserve={() => openReservation(gown.id)}
              onError={setError}
            />
          ))}
        </div>
      )}

      <OperationDialog
        kind={dialog === "gown" ? "gown" : "reservation"}
        groups={data.groups}
        gowns={gowns}
        {...(gownId ? { gownId } : {})}
        open={dialog !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDialog(null);
            setGownId(undefined);
          }
        }}
      />
    </section>
  );
}

function GownCard({
  gown,
  onReserve,
  onError,
}: {
  gown: GownRow;
  onReserve: () => void;
  onError: (message: string) => void;
}) {
  const reservations = [...gown.apartados].sort(
    (a, b) => a.fecha.localeCompare(b.fecha) || a.id.localeCompare(b.id),
  );
  const full = gown.disponibles <= 0 && gown.cantidad_total > 0;

  return (
    <article className="gown-card">
      <header className="gown-card-head">
        <div className="min-w-0">
          <h2 className="break-words font-display text-xl font-semibold">Talla {gown.talla}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{gown.color}</p>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <div className="text-right">
            <p className="text-xs text-muted-foreground">En inventario</p>
            <p className="font-semibold tabular-nums">{gown.cantidad_total}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Apartadas</p>
            <p className="font-semibold tabular-nums">{gown.apartadas}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Libres el día más cargado</p>
            <p
              className={`font-semibold tabular-nums ${full ? "text-destructive" : "text-primary"}`}
            >
              {gown.disponibles}
            </p>
          </div>
          <Button variant="outline" className="min-h-11" onClick={onReserve}>
            Apartar
          </Button>
        </div>
      </header>

      {reservations.length === 0 ? (
        <p className="px-5 py-6 text-sm text-muted-foreground">
          Sin togas apartadas de esta talla.
        </p>
      ) : (
        <ul>
          {reservations.map((reservation) => (
            <li key={reservation.id} className="gown-reservation">
              <div className="min-w-0">
                <p className="break-words font-medium">{groupLabel(reservation.grupo)}</p>
                <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                  <CalendarDays className="size-4 shrink-0" />
                  {dateLabel(reservation.fecha)}
                </p>
              </div>
              <span className="font-semibold tabular-nums">{reservation.cantidad} togas</span>
              <ReleaseButton id={reservation.id} onError={onError} />
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
