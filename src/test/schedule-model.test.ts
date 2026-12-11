import { describe, expect, it } from "vitest";
import {
  sessionStates,
  sessionStateLabel,
  timeLabel,
  isActive,
  sortSessions,
  upcomingSessions,
  pastSessions,
  groupSessionsByDay,
  scheduleStats,
  reservedOn,
  availableOn,
  gownStats,
  gownLabel,
  sortGowns,
  groupLabel,
  sortGroupRefs,
  friendlyMessage,
  type SessionRow,
  type Reservation,
  type GownRow,
  type GroupRef,
} from "@/lib/schedule-model";

const group = (overrides: Partial<GroupRef> = {}): GroupRef => ({
  id: "g",
  nombre: "6° A",
  escuela: "Colegio Los Cedros",
  ...overrides,
});

const session = (overrides: Partial<SessionRow> = {}): SessionRow => ({
  id: "s",
  grupo_id: "g",
  fotografo_id: "f",
  fecha: "2026-12-20",
  hora: "10:00:00",
  estado: "programada",
  creada_en: "2026-12-01T10:00:00Z",
  grupo: group(),
  fotografo: { id: "f", nombre: "Luis Mena", activo: true },
  ...overrides,
});

const reservation = (overrides: Partial<Reservation> = {}): Reservation => ({
  id: "r",
  toga_id: "t",
  grupo_id: "g",
  fecha: "2026-12-20",
  cantidad: 10,
  creado_en: "",
  ...overrides,
});

const gown = (overrides: Partial<GownRow> = {}): GownRow => ({
  id: "t",
  talla: "M",
  color: "Azul marino",
  cantidad_total: 100,
  apartadas: 0,
  disponibles: 100,
  apartados: [],
  ...overrides,
});

describe("Reglas de la agenda", () => {
  it("admite exactamente los cuatro estados de sesión del diseño", () => {
    expect(sessionStates).toEqual(["programada", "confirmada", "realizada", "cancelada"]);
  });

  it("muestra la hora sin los segundos que devuelve la base de datos", () => {
    expect(timeLabel("09:00:00")).toBe("09:00");
  });

  it("escribe los estados con mayúscula inicial", () => {
    expect(sessionStateLabel("confirmada")).toBe("Confirmada");
  });

  it("considera ocupado todo menos lo cancelado, igual que el índice sesiones_sin_cruce", () => {
    expect(isActive(session({ estado: "programada" }))).toBe(true);
    expect(isActive(session({ estado: "confirmada" }))).toBe(true);
    expect(isActive(session({ estado: "realizada" }))).toBe(true);
    expect(isActive(session({ estado: "cancelada" }))).toBe(false);
  });

  it("ordena las sesiones por fecha y después por hora", () => {
    const ordered = sortSessions([
      session({ id: "b", fecha: "2026-12-20", hora: "14:00:00" }),
      session({ id: "c", fecha: "2026-12-21", hora: "08:00:00" }),
      session({ id: "a", fecha: "2026-12-20", hora: "09:00:00" }),
    ]);
    expect(ordered.map((s) => s.id)).toEqual(["a", "b", "c"]);
  });

  it("cuenta como próxima la sesión de hoy, no solo las de mañana", () => {
    const ids = upcomingSessions(
      [
        session({ id: "hoy", fecha: "2026-12-11" }),
        session({ id: "ayer", fecha: "2026-12-10" }),
        session({ id: "manana", fecha: "2026-12-12" }),
      ],
      "2026-12-11",
    ).map((s) => s.id);
    expect(ids).toEqual(["hoy", "manana"]);
  });

  it("saca de las próximas las sesiones canceladas", () => {
    const ids = upcomingSessions(
      [
        session({ id: "viva", fecha: "2026-12-20" }),
        session({ id: "muerta", fecha: "2026-12-20", estado: "cancelada" }),
      ],
      "2026-12-11",
    ).map((s) => s.id);
    expect(ids).toEqual(["viva"]);
  });

  it("manda al historial lo pasado y lo cancelado, de lo más reciente a lo más viejo", () => {
    const ids = pastSessions(
      [
        session({ id: "vieja", fecha: "2026-12-01" }),
        session({ id: "reciente", fecha: "2026-12-09" }),
        session({ id: "cancelada", fecha: "2026-12-30", estado: "cancelada" }),
        session({ id: "futura", fecha: "2026-12-25" }),
      ],
      "2026-12-11",
    ).map((s) => s.id);
    expect(ids).toEqual(["cancelada", "reciente", "vieja"]);
  });

  it("agrupa las sesiones por día conservando el orden", () => {
    const days = groupSessionsByDay([
      session({ id: "b", fecha: "2026-12-21", hora: "09:00:00" }),
      session({ id: "a", fecha: "2026-12-20", hora: "09:00:00" }),
      session({ id: "c", fecha: "2026-12-21", hora: "12:00:00" }),
    ]);
    expect(days.map((d) => d.fecha)).toEqual(["2026-12-20", "2026-12-21"]);
    expect(days[1]?.items.map((s) => s.id)).toEqual(["b", "c"]);
  });

  it("cuenta próximas, las de hoy y las que faltan por confirmar", () => {
    const stats = scheduleStats(
      [
        session({ id: "a", fecha: "2026-12-11", estado: "programada" }),
        session({ id: "b", fecha: "2026-12-20", estado: "confirmada" }),
        session({ id: "c", fecha: "2026-12-20", estado: "programada" }),
        session({ id: "d", fecha: "2026-12-01", estado: "realizada" }),
      ],
      "2026-12-11",
    );
    expect(stats).toEqual({ upcoming: 3, today: 1, unconfirmed: 2 });
  });
});

describe("Reglas del inventario de togas", () => {
  it("cuenta solo lo apartado en esa fecha, porque los apartados son por día", () => {
    const reservations = [
      reservation({ id: "a", fecha: "2026-12-20", cantidad: 30 }),
      reservation({ id: "b", fecha: "2026-12-20", cantidad: 50 }),
      reservation({ id: "c", fecha: "2026-12-21", cantidad: 70 }),
      reservation({ id: "d", toga_id: "otra", fecha: "2026-12-20", cantidad: 90 }),
    ];
    expect(reservedOn(reservations, "t", "2026-12-20")).toBe(80);
    expect(reservedOn(reservations, "t", "2026-12-21")).toBe(70);
    expect(reservedOn(reservations, "t", "2026-12-22")).toBe(0);
  });

  it("calcula las disponibles del día igual que el trigger trg_validar_togas", () => {
    const reservations = [reservation({ cantidad: 80, fecha: "2026-12-20" })];
    expect(availableOn(gown(), reservations, "2026-12-20")).toBe(20);
    expect(availableOn(gown(), reservations, "2026-12-21")).toBe(100);
  });

  it("suma el inventario y lo apartado de todas las tallas", () => {
    const stats = gownStats([
      gown({ id: "a", cantidad_total: 100, apartadas: 80 }),
      gown({ id: "b", cantidad_total: 40, apartadas: 10 }),
    ]);
    expect(stats).toEqual({ total: 140, reserved: 90, sizes: 2 });
  });

  it("nombra las togas por talla y color", () => {
    expect(gownLabel({ talla: "CH", color: "Azul marino" })).toBe("Talla CH · Azul marino");
  });

  it("ordena las tallas con número de forma natural", () => {
    const ordered = sortGowns([
      gown({ id: "c", talla: "10" }),
      gown({ id: "a", talla: "2" }),
      gown({ id: "b", talla: "9" }),
    ]);
    expect(ordered.map((g) => g.talla)).toEqual(["2", "9", "10"]);
  });
});

describe("Nombres y mensajes", () => {
  it("nombra el grupo con su escuela por delante", () => {
    expect(groupLabel(group())).toBe("Colegio Los Cedros - 6° A");
  });

  it("avisa cuando el grupo ya no está disponible en lugar de reventar", () => {
    expect(groupLabel(null)).toBe("Grupo no disponible");
  });

  it("ordena los grupos por escuela y luego por nombre", () => {
    const ordered = sortGroupRefs([
      group({ id: "b", escuela: "Instituto Arboleda", nombre: "3° B" }),
      group({ id: "a", escuela: "Colegio Los Cedros", nombre: "6° B" }),
      group({ id: "c", escuela: "Colegio Los Cedros", nombre: "6° A" }),
    ]);
    expect(ordered.map((g) => g.id)).toEqual(["c", "a", "b"]);
  });

  it("traduce el choque de horarios del fotógrafo a algo entendible", () => {
    const raw = 'duplicate key value violates unique constraint "sesiones_sin_cruce"';
    expect(friendlyMessage(raw)).toContain("ya tiene una sesión agendada");
    expect(friendlyMessage(raw)).not.toContain("duplicate key");
  });

  it("traduce la talla y color repetidos del inventario", () => {
    expect(
      friendlyMessage('duplicate key value violates unique constraint "togas_talla_color_key"'),
    ).toContain("talla");
  });

  it("respeta tal cual los mensajes que la base de datos ya manda en español", () => {
    const fromTrigger = "No se puede confirmar la fecha: el grupo no tiene anticipo registrado.";
    expect(friendlyMessage(fromTrigger)).toBe(fromTrigger);
  });
});
