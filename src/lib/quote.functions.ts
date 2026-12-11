import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { attachModuleAuth } from "./module-auth";
import { friendlyMessage } from "./schedule-model";
import {
  lineQuantity,
  quoteStates,
  type Service,
  type QuoteLine,
  type QuoteRecord,
  type CatalogData,
} from "./quote-model";

type Table<Row> = { Row: Row; Insert: Partial<Row>; Update: Partial<Row>; Relationships: [] };
type CatalogDatabase = {
  public: {
    Tables: {
      servicios: Table<Service>;
      cotizaciones: Table<QuoteRecord>;
      servicios_cotizados: Table<QuoteLine>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

function catalogClient(client: unknown) {
  return client as SupabaseClient<CatalogDatabase>;
}

async function allRows<T>(
  fetchPage: (
    start: number,
    end: number,
  ) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
) {
  const rows: T[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await fetchPage(offset, offset + 499);
    if (error) throw new Error(friendlyMessage(error.message));
    const page = data ?? [];
    rows.push(...page);
    if (page.length < 500) return rows;
  }
}

async function result<T>(fn: () => Promise<T>) {
  try {
    return { data: await fn(), error: null };
  } catch (error) {
    return {
      data: null,
      error: friendlyMessage(error instanceof Error ? error.message : String(error)),
    };
  }
}

export const loadCatalog = createServerFn({ method: "POST" })
  .middleware([attachModuleAuth, requireSupabaseAuth])
  .handler(async ({ context }) =>
    result<CatalogData>(async () => {
      const db = catalogClient(context.supabase);
      const [services, quotes, lines] = await Promise.all([
        allRows<Service>((a, b) =>
          db.from("servicios").select("*").order("nombre").order("id").range(a, b),
        ),
        allRows<QuoteRecord>((a, b) =>
          db
            .from("cotizaciones")
            .select("*")
            .order("creada_en", { ascending: false })
            .order("id")
            .range(a, b),
        ),
        allRows<QuoteLine>((a, b) =>
          db.from("servicios_cotizados").select("*").order("id").range(a, b),
        ),
      ]);
      const serviceById = new Map(services.map((s) => [s.id, s]));
      return {
        services,
        quotes: quotes.map((quote) => ({
          ...quote,
          lineas: lines
            .filter((line) => line.cotizacion_id === quote.id)
            .map((line) => ({ ...line, servicio: serviceById.get(line.servicio_id) ?? null })),
        })),
      };
    }),
  );

export const createService = createServerFn({ method: "POST" })
  .middleware([attachModuleAuth, requireSupabaseAuth])
  .inputValidator(
    z.object({
      nombre: z.string().trim().min(1),
      precio: z.number().min(0),
      por_alumno: z.boolean(),
      opcional: z.boolean(),
    }),
  )
  .handler(async ({ context, data }) =>
    result(async () => {
      const { data: saved, error } = await catalogClient(context.supabase)
        .from("servicios")
        .insert({ ...data, activo: true })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return saved;
    }),
  );

export const updateService = createServerFn({ method: "POST" })
  .middleware([attachModuleAuth, requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.uuid(),
      precio: z.number().min(0).optional(),
      opcional: z.boolean().optional(),
      activo: z.boolean().optional(),
    }),
  )
  .handler(async ({ context, data }) =>
    result(async () => {
      const changes: Partial<Service> = {};
      if (data.precio !== undefined) changes.precio = data.precio;
      if (data.opcional !== undefined) changes.opcional = data.opcional;
      if (data.activo !== undefined) changes.activo = data.activo;
      if (Object.keys(changes).length === 0)
        throw new Error("No se indicó ningún cambio para el servicio.");

      const { data: saved, error } = await catalogClient(context.supabase)
        .from("servicios")
        .update(changes)
        .eq("id", data.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return saved;
    }),
  );

/**
 * La cotización se guarda con el precio del servicio en el momento de cotizar, no con una
 * referencia al catálogo, para que un cambio de precio posterior no altere lo ya presentado
 * al comité. Si falla el guardado de alguna partida, se elimina la cotización para no dejar
 * un encabezado con un total que sus partidas no respaldan.
 */
export const createQuote = createServerFn({ method: "POST" })
  .middleware([attachModuleAuth, requireSupabaseAuth])
  .inputValidator(
    z.object({
      grupo_id: z.uuid(),
      num_alumnos: z.number().int().positive(),
      servicio_ids: z.array(z.uuid()).min(1),
    }),
  )
  .handler(async ({ context, data }) =>
    result(async () => {
      const db = catalogClient(context.supabase);

      const { data: services, error: catalogError } = await db
        .from("servicios")
        .select("*")
        .in("id", data.servicio_ids);
      if (catalogError) throw new Error(catalogError.message);
      const chosen = (services ?? []).filter((s) => s.activo);
      if (chosen.length === 0)
        throw new Error("Ninguno de los servicios seleccionados sigue activo en el catálogo.");

      const lines = chosen.map((service) => ({
        servicio_id: service.id,
        cantidad: lineQuantity(service, data.num_alumnos),
        precio_unitario: Number(service.precio),
      }));
      const total = lines.reduce((sum, line) => sum + line.cantidad * line.precio_unitario, 0);

      const { data: quote, error: quoteError } = await db
        .from("cotizaciones")
        .insert({ grupo_id: data.grupo_id, total, estado: "enviada" })
        .select()
        .single();
      if (quoteError) throw new Error(quoteError.message);

      const { error: linesError } = await db
        .from("servicios_cotizados")
        .insert(lines.map((line) => ({ ...line, cotizacion_id: quote.id })));
      if (linesError) {
        await db.from("cotizaciones").delete().eq("id", quote.id);
        throw new Error(linesError.message);
      }
      return quote;
    }),
  );

export const changeQuoteState = createServerFn({ method: "POST" })
  .middleware([attachModuleAuth, requireSupabaseAuth])
  .inputValidator(z.object({ id: z.uuid(), estado: z.enum(quoteStates) }))
  .handler(async ({ context, data }) =>
    result(async () => {
      const { data: saved, error } = await catalogClient(context.supabase)
        .from("cotizaciones")
        .update({ estado: data.estado })
        .eq("id", data.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return saved;
    }),
  );
