import { describe, expect, it } from "vitest";
import {
  quoteStates,
  quoteStateLabel,
  lineQuantity,
  lineTotal,
  quoteTotal,
  priceLabel,
  kindLabel,
  activeServices,
  sortServices,
  quotesOfGroup,
  acceptedQuote,
  hasAcceptedQuote,
  catalogStats,
  type Service,
  type QuoteWithLines,
} from "@/lib/quote-model";

const service = (overrides: Partial<Service> = {}): Service => ({
  id: "s",
  nombre: "Sesión de retrato",
  precio: 180,
  por_alumno: true,
  opcional: false,
  activo: true,
  ...overrides,
});

const quote = (overrides: Partial<QuoteWithLines> = {}): QuoteWithLines => ({
  id: "q",
  grupo_id: "g",
  total: 1000,
  estado: "enviada",
  creada_en: "2026-12-01T10:00:00Z",
  lineas: [],
  ...overrides,
});

describe("Cálculo de la cotización", () => {
  it("admite exactamente los tres estados que acepta la base de datos", () => {
    expect(quoteStates).toEqual(["enviada", "aceptada", "rechazada"]);
  });

  it("escribe los estados con mayúscula inicial", () => {
    expect(quoteStateLabel("aceptada")).toBe("Aceptada");
  });

  it("multiplica por el número de alumnos cuando el servicio se cobra por alumno", () => {
    expect(lineQuantity(service({ por_alumno: true }), 42)).toBe(42);
    expect(lineTotal(service({ por_alumno: true, precio: 180 }), 42)).toBe(7560);
  });

  it("cobra una sola vez cuando el servicio se cobra por grupo", () => {
    expect(lineQuantity(service({ por_alumno: false }), 42)).toBe(1);
    expect(lineTotal(service({ por_alumno: false, precio: 3500 }), 42)).toBe(3500);
  });

  it("nunca cotiza cero piezas aunque el grupo venga sin alumnos", () => {
    expect(lineQuantity(service({ por_alumno: true }), 0)).toBe(1);
  });

  it("suma las partidas elegidas para obtener el total", () => {
    const total = quoteTotal(
      [
        service({ id: "a", precio: 180, por_alumno: true }),
        service({ id: "b", precio: 3500, por_alumno: false }),
      ],
      42,
    );
    expect(total).toBe(7560 + 3500);
  });

  it("describe la forma de cobro y el tipo de cada servicio", () => {
    expect(priceLabel(service({ por_alumno: true }))).toBe("Por alumno");
    expect(priceLabel(service({ por_alumno: false }))).toBe("Por grupo");
    expect(kindLabel(service({ opcional: true }))).toBe("Opcional");
    expect(kindLabel(service({ opcional: false }))).toBe("Incluido");
  });
});

describe("Catálogo de servicios", () => {
  it("deja fuera los servicios desactivados", () => {
    const ids = activeServices([service({ id: "a" }), service({ id: "b", activo: false })]).map(
      (s) => s.id,
    );
    expect(ids).toEqual(["a"]);
  });

  it("muestra primero los incluidos y después los opcionales", () => {
    const ids = sortServices([
      service({ id: "opcional", nombre: "Album extra", opcional: true }),
      service({ id: "incluido", nombre: "Toma grupal", opcional: false }),
    ]).map((s) => s.id);
    expect(ids).toEqual(["incluido", "opcional"]);
  });

  it("cuenta activos, incluidos y opcionales por separado", () => {
    const stats = catalogStats([
      service({ id: "a", opcional: false }),
      service({ id: "b", opcional: true }),
      service({ id: "c", opcional: true }),
      service({ id: "d", activo: false, opcional: true }),
    ]);
    expect(stats).toEqual({ active: 3, included: 1, optional: 2 });
  });
});

describe("Cotizaciones de un grupo", () => {
  it("solo trae las del grupo pedido, de la más reciente a la más antigua", () => {
    const ids = quotesOfGroup(
      [
        quote({ id: "vieja", creada_en: "2026-12-01T10:00:00Z" }),
        quote({ id: "otroGrupo", grupo_id: "x" }),
        quote({ id: "nueva", creada_en: "2026-12-05T10:00:00Z" }),
      ],
      "g",
    ).map((q) => q.id);
    expect(ids).toEqual(["nueva", "vieja"]);
  });

  it("elige el mayor total entre las aceptadas, igual que saldo_grupo()", () => {
    const elegida = acceptedQuote([
      quote({ id: "a", total: 18200, estado: "aceptada" }),
      quote({ id: "b", total: 25000, estado: "enviada" }),
      quote({ id: "c", total: 20800, estado: "aceptada" }),
    ]);
    expect(elegida?.id).toBe("c");
  });

  it("no señala ninguna cuando no hay cotización aceptada", () => {
    expect(
      acceptedQuote([quote({ estado: "enviada" }), quote({ estado: "rechazada" })]),
    ).toBeNull();
    expect(hasAcceptedQuote([quote({ estado: "enviada" })], "g")).toBe(false);
  });

  it("reconoce que el grupo ya tiene una cotización aceptada", () => {
    expect(hasAcceptedQuote([quote({ estado: "aceptada" })], "g")).toBe(true);
  });
});
