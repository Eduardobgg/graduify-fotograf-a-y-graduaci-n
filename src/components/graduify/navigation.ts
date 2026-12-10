import { House, CalendarDays, ClipboardList, GraduationCap, Wallet, Users } from "lucide-react";

export const navigation = [
  { title: "Inicio", path: "/", icon: House },
  { title: "Agenda", path: "/agenda", icon: CalendarDays },
  { title: "Pedidos", path: "/pedidos", icon: ClipboardList },
  { title: "Togas", path: "/togas", icon: GraduationCap },
  { title: "Pagos", path: "/pagos", icon: Wallet },
  { title: "Usuarios", path: "/usuarios", icon: Users },
] as const;
