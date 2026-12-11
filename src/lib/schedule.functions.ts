import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { attachModuleAuth } from "./module-auth";
import {
  friendlyMessage,
  reservedOn,
  sessionStates,
  type Photographer,
  type Gown,
  type Reservation,
  type Session,
  type GroupRef,
  type OperationsData,
} from "./schedule-model";

type SchoolRow = { id: string; nombre: string };
type GroupRow = { id: string; nombre: string; escuela_id: string };

type Table<Row> = { Row: Row; Insert: Partial<Row>; Update: Partial<Row>; Relationships: [] };
type OperationsDatabase = {
  public: {
    Tables: {
      escuelas: Table<SchoolRow>;
      grupos: Table<GroupRow>;
      fotografos: Table<Photographer>;
      togas: Table<Gown>;
      sesiones: Table<Session>;
      apartados_togas: Table<Reservation>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

function operationsClient(client: unknown) {
  return client as SupabaseClient<OperationsDatabase>;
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

export const loadOperations = createServerFn({ method: "POST" })
  .middleware([attachModuleAuth, requireSupabaseAuth])
  .handler(async ({ context }) =>
    result<OperationsData>(async () => {
      const db = operationsClient(context.supabase);
      const [schools, groupRows, photographers, gowns, sessions, reservations] = await Promise.all([
        allRows<SchoolRow>((a, b) =>
          db.from("escuelas").select("id,nombre").order("nombre").order("id").range(a, b),
        ),
        allRows<GroupRow>((a, b) =>
          db.from("grupos").select("id,nombre,escuela_id").order("nombre").order("id").range(a, b),
        ),
        allRows<Photographer>((a, b) =>
          db.from("fotografos").select("*").order("nombre").order("id").range(a, b),
        ),
        allRows<Gown>((a, b) =>
          db.from("togas").select("*").order("talla").order("color").order("id").range(a, b),
        ),
        allRows<Session>((a, b) =>
          db.from("sesiones").select("*").order("fecha").order("hora").order("id").range(a, b),
        ),
        allRows<Reservation>((a, b) =>
          db.from("apartados_togas").select("*").order("fecha").order("id").range(a, b),
        ),
      ]);

      const schoolName = new Map(schools.map((s) => [s.id, s.nombre]));
      const groups: GroupRef[] = groupRows.map((g) => ({
        id: g.id,
        nombre: g.nombre,
        escuela: schoolName.get(g.escuela_id) ?? "Sin escuela",
      }));
      const groupById = new Map(groups.map((g) => [g.id, g]));
      const photographerById = new Map(photographers.map((p) => [p.id, p]));

      return {
        photographers,
        groups,
        sessions: sessions.map((s) => ({
          ...s,
          grupo: groupById.get(s.grupo_id) ?? null,
          fotografo: photographerById.get(s.fotografo_id) ?? null,
        })),
        gowns: gowns.map((gown) => {
          const apartados = reservations
            .filter((r) => r.toga_id === gown.id)
            .map((r) => ({ ...r, grupo: groupById.get(r.grupo_id) ?? null }));
          const apartadas = apartados.reduce((sum, r) => sum + r.cantidad, 0);
          // La disponibilidad del día más cargado es la que marca el límite real del inventario.
          const worstDay = Math.max(
            0,
            ...apartados.map((r) => reservedOn(reservations, gown.id, r.fecha)),
          );
          return { ...gown, apartados, apartadas, disponibles: gown.cantidad_total - worstDay };
        }),
      };
    }),
  );

export const createPhotographer = createServerFn({ method: "POST" })
  .middleware([attachModuleAuth, requireSupabaseAuth])
  .inputValidator(z.object({ nombre: z.string().trim().min(1) }))
  .handler(async ({ context, data }) =>
    result(async () => {
      const { data: saved, error } = await operationsClient(context.supabase)
        .from("fotografos")
        .insert({ nombre: data.nombre, activo: true })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return saved;
    }),
  );

export const createSession = createServerFn({ method: "POST" })
  .middleware([attachModuleAuth, requireSupabaseAuth])
  .inputValidator(
    z.object({
      grupo_id: z.uuid(),
      fotografo_id: z.uuid(),
      fecha: z.string().min(1),
      hora: z.string().min(1),
      estado: z.enum(sessionStates),
    }),
  )
  .handler(async ({ context, data }) =>
    result(async () => {
      const { data: saved, error } = await operationsClient(context.supabase)
        .from("sesiones")
        .insert(data)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return saved;
    }),
  );

export const changeSessionState = createServerFn({ method: "POST" })
  .middleware([attachModuleAuth, requireSupabaseAuth])
  .inputValidator(z.object({ id: z.uuid(), estado: z.enum(sessionStates) }))
  .handler(async ({ context, data }) =>
    result(async () => {
      const { data: saved, error } = await operationsClient(context.supabase)
        .from("sesiones")
        .update({ estado: data.estado })
        .eq("id", data.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return saved;
    }),
  );

export const createGown = createServerFn({ method: "POST" })
  .middleware([attachModuleAuth, requireSupabaseAuth])
  .inputValidator(
    z.object({
      talla: z.string().trim().min(1),
      color: z.string().trim().min(1),
      cantidad_total: z.number().int().min(0),
    }),
  )
  .handler(async ({ context, data }) =>
    result(async () => {
      const { data: saved, error } = await operationsClient(context.supabase)
        .from("togas")
        .insert(data)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return saved;
    }),
  );

export const updateGownStock = createServerFn({ method: "POST" })
  .middleware([attachModuleAuth, requireSupabaseAuth])
  .inputValidator(z.object({ id: z.uuid(), cantidad_total: z.number().int().min(0) }))
  .handler(async ({ context, data }) =>
    result(async () => {
      const { data: saved, error } = await operationsClient(context.supabase)
        .from("togas")
        .update({ cantidad_total: data.cantidad_total })
        .eq("id", data.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return saved;
    }),
  );

export const reserveGowns = createServerFn({ method: "POST" })
  .middleware([attachModuleAuth, requireSupabaseAuth])
  .inputValidator(
    z.object({
      toga_id: z.uuid(),
      grupo_id: z.uuid(),
      fecha: z.string().min(1),
      cantidad: z.number().int().positive(),
    }),
  )
  .handler(async ({ context, data }) =>
    result(async () => {
      const { data: saved, error } = await operationsClient(context.supabase)
        .from("apartados_togas")
        .insert(data)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return saved;
    }),
  );

export const releaseReservation = createServerFn({ method: "POST" })
  .middleware([attachModuleAuth, requireSupabaseAuth])
  .inputValidator(z.object({ id: z.uuid() }))
  .handler(async ({ context, data }) =>
    result(async () => {
      const { error } = await operationsClient(context.supabase)
        .from("apartados_togas")
        .delete()
        .eq("id", data.id);
      if (error) throw new Error(error.message);
      return { id: data.id };
    }),
  );
