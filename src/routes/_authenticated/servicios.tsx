import { createFileRoute, redirect } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Tags, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Metrics, ModuleError, ErrorNotice } from "@/components/graduify/groups-ui";
import { ServiceDialog } from "@/components/graduify/quote-ui";
import { isAdministrator } from "@/lib/auth";
import { money } from "@/lib/group-model";
import { catalogKey, catalogQuery } from "@/lib/quote-queries";
import { updateService } from "@/lib/quote.functions";
import { catalogStats, kindLabel, priceLabel, sortServices, type Service } from "@/lib/quote-model";

export const Route = createFileRoute("/_authenticated/servicios")({
  beforeLoad: ({ context }) => {
    if (!isAdministrator(context.profile.rol)) throw redirect({ to: "/", replace: true });
  },
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(catalogQuery());
  },
  errorComponent: ModuleError,
  head: () => ({
    meta: [
      { title: "Servicios | Graduify" },
      {
        name: "description",
        content: "Catálogo de servicios de Graduify, con su precio y su forma de cobro.",
      },
      { property: "og:title", content: "Servicios | Graduify" },
      {
        property: "og:description",
        content: "Catálogo de servicios de Graduify, con su precio y su forma de cobro.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(catalogQuery());
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const services = sortServices(data.services);
  const stats = catalogStats(data.services);

  return (
    <section className="module-section">
      <div className="module-heading">
        <div>
          <div className="flex items-center gap-3">
            <Tags className="size-7 text-primary" />
            <h1 className="text-3xl font-semibold">Servicios</h1>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Catálogo con el que se arman las cotizaciones
          </p>
        </div>
        <Button className="min-h-11" onClick={() => setOpen(true)}>
          <Plus />
          Nuevo servicio
        </Button>
      </div>

      <Metrics
        items={[
          { label: "Servicios activos", value: stats.active },
          { label: "Incluidos en el paquete", value: stats.included },
          { label: "Opcionales", value: stats.optional },
        ]}
      />

      {error !== null && (
        <div className="mb-6">
          <ErrorNotice message={error} />
        </div>
      )}

      {services.length === 0 ? (
        <div className="py-14 text-center">
          <Tags className="mx-auto mb-4 size-10 text-muted-foreground" />
          <p className="text-lg font-medium">El catálogo está vacío</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Registra un servicio para poder cotizar a los grupos.
          </p>
        </div>
      ) : (
        <div className="record-list">
          <div className="service-table-head">
            <span>Servicio</span>
            <span>Precio</span>
            <span>Cobro</span>
            <span>Tipo</span>
            <span>Disponible</span>
          </div>
          {services.map((service) => (
            <ServiceRow key={service.id} service={service} onError={setError} />
          ))}
        </div>
      )}

      <ServiceDialog open={open} onOpenChange={setOpen} />
    </section>
  );
}

function ServiceRow({
  service,
  onError,
}: {
  service: Service;
  onError: (message: string | null) => void;
}) {
  const queryClient = useQueryClient();
  const save = useServerFn(updateService);

  const mutation = useMutation({
    mutationFn: async (activo: boolean) => {
      const response = await save({ data: { id: service.id, activo } });
      if (response.error !== null) throw new Error(response.error);
      return response.data;
    },
    onSuccess: async () => {
      onError(null);
      await queryClient.invalidateQueries({ queryKey: catalogKey });
    },
    onError: (err) => onError(err.message),
  });

  return (
    <div className={`service-row ${service.activo ? "" : "is-inactive"}`}>
      <p className="min-w-0 break-words font-semibold">{service.nombre}</p>
      <span className="tabular-nums">
        <span className="mobile-value-label">Precio</span>
        {money(Number(service.precio))}
      </span>
      <span className="text-sm text-muted-foreground">
        <span className="mobile-value-label">Cobro</span>
        {priceLabel(service)}
      </span>
      <span className={`state-badge ${service.opcional ? "quote-enviada" : "session-confirmada"}`}>
        {kindLabel(service)}
      </span>
      <Button
        variant={service.activo ? "ghost" : "outline"}
        size="sm"
        className="min-h-11 justify-self-start"
        disabled={mutation.isPending}
        onClick={() => mutation.mutate(!service.activo)}
      >
        {service.activo ? "Desactivar" : "Activar"}
      </Button>
    </div>
  );
}
