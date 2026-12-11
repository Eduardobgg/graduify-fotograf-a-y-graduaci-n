import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ErrorNotice, Field } from "@/components/graduify/groups-ui";
import { unwrap } from "@/lib/group-queries";
import { localToday } from "@/lib/group-model";
import { operationsKey } from "@/lib/schedule-queries";
import {
  createGown,
  createPhotographer,
  createSession,
  releaseReservation,
  reserveGowns,
} from "@/lib/schedule.functions";
import {
  availableOn,
  gownLabel,
  groupLabel,
  sessionStateLabel,
  sessionStates,
  sortGroupRefs,
  sortGowns,
  type GownRow,
  type GroupRef,
  type Photographer,
  type SessionState,
} from "@/lib/schedule-model";

export type OperationKind = "session" | "photographer" | "gown" | "reservation";

const titles: Record<OperationKind, string> = {
  session: "Agendar sesión",
  photographer: "Nuevo fotógrafo",
  gown: "Agregar togas al inventario",
  reservation: "Apartar togas",
};

export function SessionStateBadge({ state }: { state: SessionState }) {
  return <span className={`state-badge session-${state}`}>{sessionStateLabel(state)}</span>;
}

export function OperationDialog({
  kind,
  groups,
  photographers,
  gowns,
  gownId,
  open,
  onOpenChange,
}: {
  kind: OperationKind;
  groups: GroupRef[];
  photographers?: Photographer[];
  gowns?: GownRow[];
  gownId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[90svh] w-[calc(100%_-_2rem)] overflow-y-auto rounded-lg bg-card"
      >
        <DialogTitle className="pr-10 font-display text-xl tracking-normal">
          {titles[kind]}
        </DialogTitle>
        {open && (
          <OperationForm
            kind={kind}
            groups={groups}
            photographers={photographers ?? []}
            gowns={gowns ?? []}
            {...(gownId ? { gownId } : {})}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function OperationForm({
  kind,
  groups,
  photographers,
  gowns,
  gownId,
  onClose,
}: {
  kind: OperationKind;
  groups: GroupRef[];
  photographers: Photographer[];
  gowns: GownRow[];
  gownId?: string;
  onClose: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [reservationDate, setReservationDate] = useState(localToday());
  const [selectedGown, setSelectedGown] = useState(gownId ?? gowns[0]?.id ?? "");
  const queryClient = useQueryClient();
  const sessionFn = useServerFn(createSession);
  const photographerFn = useServerFn(createPhotographer);
  const gownFn = useServerFn(createGown);
  const reserveFn = useServerFn(reserveGowns);

  const sortedGroups = sortGroupRefs(groups);
  const sortedGowns = sortGowns(gowns);
  const activePhotographers = photographers.filter((p) => p.activo);
  const gown = sortedGowns.find((g) => g.id === selectedGown);
  const available = gown ? availableOn(gown, gown.apartados, reservationDate) : 0;

  const mutation = useMutation({
    mutationFn: async (form: FormData) => {
      const text = (name: string) => String(form.get(name) ?? "");
      if (kind === "photographer")
        return unwrap(await photographerFn({ data: { nombre: text("nombre") } }));
      if (kind === "gown")
        return unwrap(
          await gownFn({
            data: {
              talla: text("talla"),
              color: text("color"),
              cantidad_total: Number(text("cantidad_total")),
            },
          }),
        );
      if (kind === "reservation")
        return unwrap(
          await reserveFn({
            data: {
              toga_id: text("toga_id"),
              grupo_id: text("grupo_id"),
              fecha: text("fecha"),
              cantidad: Number(text("cantidad")),
            },
          }),
        );
      return unwrap(
        await sessionFn({
          data: {
            grupo_id: text("grupo_id"),
            fotografo_id: text("fotografo_id"),
            fecha: text("fecha"),
            hora: text("hora"),
            estado: text("estado") as SessionState,
          },
        }),
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: operationsKey });
      onClose();
    },
    onError: (err) => setError(err.message),
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    mutation.mutate(new FormData(event.currentTarget));
  }

  const missingGroups = kind !== "photographer" && kind !== "gown" && sortedGroups.length === 0;
  const missingPhotographers = kind === "session" && activePhotographers.length === 0;
  const missingGowns = kind === "reservation" && sortedGowns.length === 0;

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <fieldset disabled={mutation.isPending} className="flex min-w-0 flex-col gap-4">
        {kind === "photographer" && (
          <Field label="Nombre del fotógrafo">
            <Input autoFocus name="nombre" required className="min-h-11" />
          </Field>
        )}

        {kind === "gown" && (
          <>
            <Field label="Talla">
              <Input
                autoFocus
                name="talla"
                required
                placeholder="CH, M, G, XG"
                className="min-h-11"
              />
            </Field>
            <Field label="Color">
              <Input name="color" required placeholder="Azul marino" className="min-h-11" />
            </Field>
            <Field label="Cantidad en inventario">
              <Input
                name="cantidad_total"
                type="number"
                min="0"
                step="1"
                required
                className="min-h-11"
              />
            </Field>
          </>
        )}

        {kind === "session" && (
          <>
            <Field label="Grupo">
              <select required name="grupo_id" defaultValue="" className="form-select">
                <option value="" disabled>
                  Selecciona un grupo
                </option>
                {sortedGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {groupLabel(g)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Fotógrafo">
              <select required name="fotografo_id" defaultValue="" className="form-select">
                <option value="" disabled>
                  Selecciona un fotógrafo
                </option>
                {activePhotographers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Fecha">
                <Input
                  name="fecha"
                  type="date"
                  required
                  defaultValue={localToday()}
                  className="min-h-11"
                />
              </Field>
              <Field label="Hora">
                <Input name="hora" type="time" required defaultValue="10:00" className="min-h-11" />
              </Field>
            </div>
            <Field label="Estado">
              <select name="estado" defaultValue="programada" className="form-select">
                {sessionStates
                  .filter((s) => s !== "realizada")
                  .map((s) => (
                    <option key={s} value={s}>
                      {sessionStateLabel(s)}
                    </option>
                  ))}
              </select>
            </Field>
            <p className="text-sm text-muted-foreground">
              Para dejarla como confirmada, el grupo ya debe tener un anticipo registrado.
            </p>
          </>
        )}

        {kind === "reservation" && (
          <>
            <Field label="Togas">
              <select
                required
                name="toga_id"
                className="form-select"
                value={selectedGown}
                onChange={(e) => setSelectedGown(e.target.value)}
              >
                {sortedGowns.map((g) => (
                  <option key={g.id} value={g.id}>
                    {gownLabel(g)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Grupo">
              <select required name="grupo_id" defaultValue="" className="form-select">
                <option value="" disabled>
                  Selecciona un grupo
                </option>
                {sortedGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {groupLabel(g)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Fecha del evento">
              <Input
                name="fecha"
                type="date"
                required
                className="min-h-11"
                value={reservationDate}
                onChange={(e) => setReservationDate(e.target.value)}
              />
            </Field>
            <Field label="Cantidad">
              <Input
                autoFocus
                name="cantidad"
                type="number"
                min="1"
                step="1"
                required
                className="min-h-11"
              />
            </Field>
            {gown && (
              <p className="text-sm text-muted-foreground">
                Disponibles ese día:{" "}
                <span className="font-semibold text-foreground tabular-nums">{available}</span> de{" "}
                {gown.cantidad_total}.
              </p>
            )}
          </>
        )}
      </fieldset>

      {missingGroups && (
        <ErrorNotice message="Primero registra al menos un grupo en la pantalla de Grupos." />
      )}
      {missingPhotographers && (
        <ErrorNotice message="Primero registra al menos un fotógrafo activo." />
      )}
      {missingGowns && <ErrorNotice message="Primero agrega togas al inventario." />}
      {error !== null && <ErrorNotice message={error} />}

      <div className="mt-2 flex justify-end gap-2">
        <Button
          variant="outline"
          type="button"
          className="min-h-11"
          disabled={mutation.isPending}
          onClick={onClose}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          className="min-h-11"
          disabled={mutation.isPending || missingGroups || missingPhotographers || missingGowns}
        >
          <Save />
          {mutation.isPending ? "Guardando…" : "Guardar"}
        </Button>
      </div>
    </form>
  );
}

export function ReleaseButton({ id, onError }: { id: string; onError: (message: string) => void }) {
  const queryClient = useQueryClient();
  const release = useServerFn(releaseReservation);
  const mutation = useMutation({
    mutationFn: async () => unwrap(await release({ data: { id } })),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: operationsKey });
    },
    onError: (err) => onError(err.message),
  });
  return (
    <Button
      variant="ghost"
      size="sm"
      className="min-h-11 text-muted-foreground"
      disabled={mutation.isPending}
      onClick={() => mutation.mutate()}
    >
      {mutation.isPending ? "Liberando…" : "Liberar"}
    </Button>
  );
}
