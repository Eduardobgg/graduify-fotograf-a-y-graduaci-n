import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Save, FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ErrorNotice, Field } from "@/components/graduify/groups-ui";
import { unwrap } from "@/lib/group-queries";
import { money, dateLabel } from "@/lib/group-model";
import { catalogKey } from "@/lib/quote-queries";
import { changeQuoteState, createQuote, createService } from "@/lib/quote.functions";
import {
  acceptedQuote,
  activeServices,
  kindLabel,
  lineQuantity,
  lineTotal,
  priceLabel,
  quoteStateLabel,
  quoteStates,
  quoteTotal,
  quotesOfGroup,
  sortServices,
  type QuoteState,
  type QuoteWithLines,
  type Service,
} from "@/lib/quote-model";

export function QuoteStateBadge({ state }: { state: QuoteState }) {
  return <span className={`state-badge quote-${state}`}>{quoteStateLabel(state)}</span>;
}

export function ServiceDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const save = useServerFn(createService);

  const mutation = useMutation({
    mutationFn: async (form: FormData) => {
      const text = (name: string) => String(form.get(name) ?? "");
      return unwrap(
        await save({
          data: {
            nombre: text("nombre"),
            precio: Number(text("precio")),
            por_alumno: text("por_alumno") === "alumno",
            opcional: text("opcional") === "opcional",
          },
        }),
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: catalogKey });
      onOpenChange(false);
    },
    onError: (err) => setError(err.message),
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    mutation.mutate(new FormData(event.currentTarget));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[90svh] w-[calc(100%_-_2rem)] overflow-y-auto rounded-lg bg-card"
      >
        <DialogTitle className="pr-10 font-display text-xl tracking-normal">
          Nuevo servicio
        </DialogTitle>
        {open && (
          <form onSubmit={submit} className="flex flex-col gap-4">
            <fieldset disabled={mutation.isPending} className="flex min-w-0 flex-col gap-4">
              <Field label="Nombre del servicio">
                <Input
                  autoFocus
                  name="nombre"
                  required
                  placeholder="Sesión de retrato"
                  className="min-h-11"
                />
              </Field>
              <Field label="Precio">
                <Input
                  name="precio"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  className="min-h-11"
                />
              </Field>
              <Field label="Cómo se cobra">
                <select name="por_alumno" defaultValue="alumno" className="form-select">
                  <option value="alumno">Por alumno</option>
                  <option value="grupo">Por grupo</option>
                </select>
              </Field>
              <Field label="Tipo">
                <select name="opcional" defaultValue="incluido" className="form-select">
                  <option value="incluido">Incluido en el paquete</option>
                  <option value="opcional">Opcional</option>
                </select>
              </Field>
              <p className="text-sm text-muted-foreground">
                Un servicio por alumno multiplica su precio por el número de alumnos del grupo. Uno
                por grupo se cobra una sola vez.
              </p>
            </fieldset>
            {error !== null && <ErrorNotice message={error} />}
            <div className="mt-2 flex justify-end gap-2">
              <Button
                variant="outline"
                type="button"
                className="min-h-11"
                disabled={mutation.isPending}
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" className="min-h-11" disabled={mutation.isPending}>
                <Save />
                {mutation.isPending ? "Guardando…" : "Guardar"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function QuoteDialog({
  services,
  groupId,
  students,
  open,
  onOpenChange,
}: {
  services: Service[];
  groupId: string;
  students: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const available = sortServices(activeServices(services));
  const [chosen, setChosen] = useState<string[]>(
    available.filter((s) => !s.opcional).map((s) => s.id),
  );
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const save = useServerFn(createQuote);

  const selected = available.filter((s) => chosen.includes(s.id));
  const total = quoteTotal(selected, students);

  const mutation = useMutation({
    mutationFn: async () =>
      unwrap(
        await save({ data: { grupo_id: groupId, num_alumnos: students, servicio_ids: chosen } }),
      ),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: catalogKey }),
        queryClient.invalidateQueries({ queryKey: ["graduify-groups"] }),
      ]);
      onOpenChange(false);
    },
    onError: (err) => setError(err.message),
  });

  function toggle(id: string) {
    setChosen((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[90svh] w-[calc(100%_-_2rem)] overflow-y-auto rounded-lg bg-card sm:max-w-2xl"
      >
        <DialogTitle className="pr-10 font-display text-xl tracking-normal">
          Nueva cotización
        </DialogTitle>
        {open && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              El total se calcula sobre los {students} alumnos registrados en el grupo.
            </p>
            {available.length === 0 ? (
              <ErrorNotice message="No hay servicios activos en el catálogo. Pide al administrador que registre al menos uno." />
            ) : (
              <ul className="quote-picker">
                {available.map((service) => {
                  const picked = chosen.includes(service.id);
                  return (
                    <li key={service.id}>
                      <label className="quote-pick">
                        <input
                          type="checkbox"
                          checked={picked}
                          onChange={() => toggle(service.id)}
                          className="size-5 shrink-0 accent-primary"
                        />
                        <span className="min-w-0">
                          <span className="block break-words font-medium">{service.nombre}</span>
                          <span className="mt-1 block text-sm text-muted-foreground">
                            {money(Number(service.precio))} · {priceLabel(service)} ·{" "}
                            {kindLabel(service)}
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-xs text-muted-foreground">
                            {lineQuantity(service, students)} ×
                          </span>
                          <span className="block font-semibold tabular-nums">
                            {money(lineTotal(service, students))}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              <span className="font-medium">Total de la cotización</span>
              <span className="font-display text-2xl font-semibold tabular-nums">
                {money(total)}
              </span>
            </div>
            {error !== null && <ErrorNotice message={error} />}
            <div className="mt-2 flex justify-end gap-2">
              <Button
                variant="outline"
                type="button"
                className="min-h-11"
                disabled={mutation.isPending}
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                className="min-h-11"
                disabled={mutation.isPending || chosen.length === 0}
                onClick={() => {
                  setError(null);
                  mutation.mutate();
                }}
              >
                <Save />
                {mutation.isPending ? "Guardando…" : "Guardar cotización"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function QuoteSection({
  quotes,
  services,
  groupId,
  students,
}: {
  quotes: QuoteWithLines[];
  services: Service[];
  groupId: string;
  students: number;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ofGroup = quotesOfGroup(quotes, groupId);
  const accepted = acceptedQuote(ofGroup);

  return (
    <section className="mb-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">
          Cotizaciones <span className="text-muted-foreground">({ofGroup.length})</span>
        </h2>
        <Button variant="outline" className="min-h-11" onClick={() => setOpen(true)}>
          <Plus />
          Nueva cotización
        </Button>
      </div>

      {error !== null && (
        <div className="mb-5">
          <ErrorNotice message={error} />
        </div>
      )}

      {ofGroup.length === 0 ? (
        <p className="border-t py-10 text-center text-muted-foreground">
          Este grupo no tiene ninguna cotización. Mientras no haya una cotización aceptada, su saldo
          se mantiene en cero.
        </p>
      ) : (
        <div className="record-list">
          {ofGroup.map((quote) => (
            <QuoteRow
              key={quote.id}
              quote={quote}
              isAccepted={accepted?.id === quote.id}
              onError={setError}
            />
          ))}
        </div>
      )}

      <QuoteDialog
        services={services}
        groupId={groupId}
        students={students}
        open={open}
        onOpenChange={setOpen}
      />
    </section>
  );
}

function QuoteRow({
  quote,
  isAccepted,
  onError,
}: {
  quote: QuoteWithLines;
  isAccepted: boolean;
  onError: (message: string | null) => void;
}) {
  const [showLines, setShowLines] = useState(false);
  const queryClient = useQueryClient();
  const change = useServerFn(changeQuoteState);

  const mutation = useMutation({
    mutationFn: async (estado: QuoteState) => {
      const response = await change({ data: { id: quote.id, estado } });
      if (response.error !== null) throw new Error(response.error);
      return response.data;
    },
    onSuccess: async () => {
      onError(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: catalogKey }),
        queryClient.invalidateQueries({ queryKey: ["graduify-groups"] }),
      ]);
    },
    onError: (err) => onError(err.message),
  });

  return (
    <div className="quote-row">
      <div className="quote-row-head">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-semibold">
            <FileText className="size-4 shrink-0 text-muted-foreground" />
            {money(Number(quote.total))}
            {isAccepted && (
              <span className="text-xs font-normal text-muted-foreground">
                define el saldo del grupo
              </span>
            )}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {dateLabel(quote.creada_en.slice(0, 10))} · {quote.lineas.length} servicios
          </p>
        </div>
        <QuoteStateBadge state={quote.estado} />
        <select
          aria-label="Estado de la cotización"
          className="form-select w-auto"
          value={quote.estado}
          disabled={mutation.isPending}
          onChange={(e) => mutation.mutate(e.target.value as QuoteState)}
        >
          {quoteStates.map((s) => (
            <option key={s} value={s}>
              {quoteStateLabel(s)}
            </option>
          ))}
        </select>
        <Button
          variant="ghost"
          size="sm"
          className="min-h-11 text-muted-foreground"
          onClick={() => setShowLines(!showLines)}
        >
          {showLines ? "Ocultar" : "Ver detalle"}
        </Button>
      </div>

      {showLines && (
        <ul className="quote-lines">
          {quote.lineas.map((line) => (
            <li key={line.id}>
              <span className="min-w-0 break-words">
                {line.servicio?.nombre ?? "Servicio retirado del catálogo"}
              </span>
              <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                {line.cantidad} × {money(Number(line.precio_unitario))}
              </span>
              <span className="shrink-0 font-medium tabular-nums">
                {money(Number(line.subtotal))}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
