export const quoteStates = ["enviada", "aceptada", "rechazada"] as const;
export type QuoteState = (typeof quoteStates)[number];

export type Service = {
  id: string;
  nombre: string;
  precio: number;
  por_alumno: boolean;
  opcional: boolean;
  activo: boolean;
};

export type QuoteLine = {
  id: string;
  cotizacion_id: string;
  servicio_id: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
};

export type QuoteRecord = {
  id: string;
  grupo_id: string;
  total: number;
  estado: QuoteState;
  creada_en: string;
};

export type QuoteWithLines = QuoteRecord & { lineas: (QuoteLine & { servicio: Service | null })[] };
export type CatalogData = { services: Service[]; quotes: QuoteWithLines[] };

export function quoteStateLabel(state: QuoteState) {
  return state.charAt(0).toUpperCase() + state.slice(1);
}

/** Un servicio por alumno se multiplica por el tamaño del grupo, uno por grupo se cobra una vez. */
export function lineQuantity(service: Pick<Service, "por_alumno">, students: number) {
  return service.por_alumno ? Math.max(1, students) : 1;
}

export function lineTotal(service: Pick<Service, "por_alumno" | "precio">, students: number) {
  return lineQuantity(service, students) * Number(service.precio);
}

export function quoteTotal(services: Pick<Service, "por_alumno" | "precio">[], students: number) {
  return services.reduce((sum, service) => sum + lineTotal(service, students), 0);
}

export function priceLabel(service: Pick<Service, "por_alumno">) {
  return service.por_alumno ? "Por alumno" : "Por grupo";
}

export function kindLabel(service: Pick<Service, "opcional">) {
  return service.opcional ? "Opcional" : "Incluido";
}

export function activeServices(services: Service[]) {
  return services.filter((s) => s.activo);
}

export function sortServices(services: Service[]) {
  return [...services].sort(
    (a, b) => Number(a.opcional) - Number(b.opcional) || a.nombre.localeCompare(b.nombre, "es-MX"),
  );
}

export function quotesOfGroup(quotes: QuoteWithLines[], groupId: string) {
  return quotes
    .filter((q) => q.grupo_id === groupId)
    .sort((a, b) => b.creada_en.localeCompare(a.creada_en) || b.id.localeCompare(a.id));
}

/**
 * saldo_grupo() en la base de datos toma el mayor total entre las cotizaciones aceptadas,
 * así que la pantalla tiene que señalar exactamente esa misma.
 */
export function acceptedQuote(quotes: QuoteWithLines[]) {
  const accepted = quotes.filter((q) => q.estado === "aceptada");
  if (accepted.length === 0) return null;
  return accepted.reduce((best, q) => (Number(q.total) > Number(best.total) ? q : best));
}

export function hasAcceptedQuote(quotes: QuoteWithLines[], groupId: string) {
  return acceptedQuote(quotesOfGroup(quotes, groupId)) !== null;
}

export function catalogStats(services: Service[]) {
  const active = activeServices(services);
  return {
    active: active.length,
    included: active.filter((s) => !s.opcional).length,
    optional: active.filter((s) => s.opcional).length,
  };
}
