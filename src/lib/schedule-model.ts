import { localToday } from "./group-model";

export const sessionStates = ["programada", "confirmada", "realizada", "cancelada"] as const;
export type SessionState = (typeof sessionStates)[number];

export type Photographer = { id: string; nombre: string; activo: boolean };
export type Gown = { id: string; talla: string; color: string; cantidad_total: number };
export type Reservation = {
  id: string;
  toga_id: string;
  grupo_id: string;
  fecha: string;
  cantidad: number;
  creado_en: string;
};
export type Session = {
  id: string;
  grupo_id: string;
  fotografo_id: string;
  fecha: string;
  hora: string;
  estado: SessionState;
  creada_en: string;
};
export type GroupRef = { id: string; nombre: string; escuela: string };

export type SessionRow = Session & { grupo: GroupRef | null; fotografo: Photographer | null };
export type GownRow = Gown & {
  apartadas: number;
  disponibles: number;
  apartados: (Reservation & { grupo: GroupRef | null })[];
};
export type OperationsData = {
  photographers: Photographer[];
  sessions: SessionRow[];
  gowns: GownRow[];
  groups: GroupRef[];
};

/** El estado 'cancelada' libera el horario del fotógrafo, por eso no cuenta como ocupado. */
export function isActive(session: Pick<Session, "estado">) {
  return session.estado !== "cancelada";
}

export function timeLabel(value: string) {
  return value.slice(0, 5);
}

export function sessionStateLabel(state: SessionState) {
  return state.charAt(0).toUpperCase() + state.slice(1);
}

export function sortSessions(sessions: SessionRow[]) {
  return [...sessions].sort(
    (a, b) =>
      a.fecha.localeCompare(b.fecha) || a.hora.localeCompare(b.hora) || a.id.localeCompare(b.id),
  );
}

export function upcomingSessions(sessions: SessionRow[], today = localToday()) {
  return sortSessions(sessions.filter((s) => isActive(s) && s.fecha >= today));
}

export function pastSessions(sessions: SessionRow[], today = localToday()) {
  return sortSessions(sessions.filter((s) => !isActive(s) || s.fecha < today)).reverse();
}

export function groupSessionsByDay(sessions: SessionRow[]) {
  const days = new Map<string, SessionRow[]>();
  for (const session of sortSessions(sessions)) {
    const day = days.get(session.fecha);
    if (day) day.push(session);
    else days.set(session.fecha, [session]);
  }
  return [...days].map(([fecha, items]) => ({ fecha, items }));
}

export function scheduleStats(sessions: SessionRow[], today = localToday()) {
  const upcoming = upcomingSessions(sessions, today);
  return {
    upcoming: upcoming.length,
    today: upcoming.filter((s) => s.fecha === today).length,
    unconfirmed: upcoming.filter((s) => s.estado === "programada").length,
  };
}

/** Las togas se apartan por fecha, así que la misma toga puede estar libre otro día. */
export function reservedOn(reservations: Reservation[], gownId: string, fecha: string) {
  return reservations
    .filter((r) => r.toga_id === gownId && r.fecha === fecha)
    .reduce((sum, r) => sum + r.cantidad, 0);
}

export function availableOn(gown: Gown, reservations: Reservation[], fecha: string) {
  return gown.cantidad_total - reservedOn(reservations, gown.id, fecha);
}

export function gownStats(gowns: GownRow[]) {
  return {
    total: gowns.reduce((sum, g) => sum + g.cantidad_total, 0),
    reserved: gowns.reduce((sum, g) => sum + g.apartadas, 0),
    sizes: gowns.length,
  };
}

export function gownLabel(gown: Pick<Gown, "talla" | "color">) {
  return `Talla ${gown.talla} · ${gown.color}`;
}

export function sortGowns(gowns: GownRow[]) {
  return [...gowns].sort(
    (a, b) =>
      a.talla.localeCompare(b.talla, "es-MX", { numeric: true }) ||
      a.color.localeCompare(b.color, "es-MX"),
  );
}

export function groupLabel(group: GroupRef | null) {
  return group ? `${group.escuela} - ${group.nombre}` : "Grupo no disponible";
}

export function sortGroupRefs(groups: GroupRef[]) {
  return [...groups].sort(
    (a, b) =>
      a.escuela.localeCompare(b.escuela, "es-MX") || a.nombre.localeCompare(b.nombre, "es-MX"),
  );
}

/**
 * La base de datos protege las reglas de negocio, pero algunos errores llegan en
 * inglés y con nombres internos. Aquí se traducen a algo que el usuario entienda.
 */
export function friendlyMessage(message: string) {
  if (message.includes("sesiones_sin_cruce"))
    return "Ese fotógrafo ya tiene una sesión agendada ese día a esa hora. Elige otro horario u otro fotógrafo.";
  if (message.includes("togas_talla_color_key"))
    return "Ya existe un registro de togas con esa talla y ese color. Edita el que ya está en el inventario.";
  return message;
}
