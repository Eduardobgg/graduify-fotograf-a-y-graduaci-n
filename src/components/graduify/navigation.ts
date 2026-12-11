import {
  House,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Wallet,
  Tags,
  Users,
} from "lucide-react";

export const navigation = [
  { title: "Inicio", path: "/", icon: House },
  { title: "Agenda", path: "/agenda", icon: CalendarDays },
  { title: "Grupos", path: "/grupos", icon: ClipboardList },
  { title: "Togas", path: "/togas", icon: GraduationCap },
  { title: "Pagos", path: "/pagos", icon: Wallet },
  { title: "Servicios", path: "/servicios", icon: Tags },
  { title: "Usuarios", path: "/usuarios", icon: Users },
] as const;

/** Pantallas que solo puede ver el administrador. */
export const adminOnlyPaths: readonly string[] = ["/servicios", "/usuarios"];
