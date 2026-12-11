import { Link, Outlet, useRouterState, getRouteApi, useNavigate } from "@tanstack/react-router";
import { GraduationCap, PanelLeftClose, PanelLeftOpen, ChevronRight, LogOut } from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getSupabase } from "@/lib/supabase";
import { isAdministrator } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { navigation, adminOnlyPaths } from "./navigation";

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { profile } = getRouteApi('/_authenticated').useRouteContext();
  const items = navigation.filter((item) => !adminOnlyPaths.includes(item.path) || isAdministrator(profile.rol));
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  async function signOut() {
    setSigningOut(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await getSupabase().auth.signOut();
    if (error) { toast.error('No se pudo cerrar sesión. Intenta de nuevo.'); setSigningOut(false); return; }
    await navigate({ to: '/auth', replace: true });
  }
  const roleLabel = profile.rol === 'administrador' ? 'Administrador' : 'Vendedor';
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const current = navigation.find((item) => item.path === pathname || (item.path === '/grupos' && pathname.startsWith('/grupos/')));
  return (
    <div className="flex min-h-svh w-full">
      <aside className={`app-sidebar sticky top-0 hidden h-svh shrink-0 flex-col md:flex ${collapsed ? "is-collapsed" : ""}`}>
        <div className={`flex h-24 items-center gap-3 ${collapsed ? "justify-center" : "px-7"}`}>
          <span className="brand-mark"><GraduationCap size={25} strokeWidth={1.7} aria-hidden="true" /></span>
          {!collapsed && <span className="brand">Graduify<span className="text-sidebar-foreground/50">.</span></span>}
        </div>
        <div className="sidebar-rule mx-5 border-t" />
        <nav aria-label="Navegación principal" className="flex-1 px-4 pt-8">
          {!collapsed && <p className="sidebar-label mb-4 px-4">PRINCIPAL</p>}
          <div className="flex flex-col gap-2">
            {items.map((item) => <Button asChild variant="ghost" className="app-nav" key={item.path}>
                <Link to={item.path} data-active={current?.path === item.path} aria-current={current?.path === item.path ? "page" : undefined} title={collapsed ? item.title : undefined} aria-label={item.title}>
                <item.icon aria-hidden="true" />{!collapsed && <span>{item.title}</span>}
              </Link>
            </Button>)}
          </div>
        </nav>
        <div className="sidebar-rule mx-5 border-t py-5">
          {!collapsed && <div className="mb-3 px-3"><p className="break-words text-sm font-medium">{profile.nombre}</p><p className="mt-1 text-xs text-sidebar-foreground/70">{roleLabel}</p></div>}
          <Button variant="ghost" className="sidebar-toggle mb-2 min-h-11 w-full" onClick={signOut} disabled={signingOut} aria-label="Cerrar sesión" title="Cerrar sesión"><LogOut />{!collapsed && <span>Cerrar sesión</span>}</Button>
          <Button variant="ghost" className="sidebar-toggle h-11 w-full" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Expandir menú" : "Contraer menú"} title={collapsed ? "Expandir menú" : "Contraer menú"}>
            {collapsed ? <PanelLeftOpen /> : <><PanelLeftClose /><span className="text-xs">Contraer menú</span></>}
          </Button>
        </div>
      </aside>
      <div className="min-w-0 flex-1 pb-20 md:pb-0">
        <header className="page-header flex min-h-20 items-center justify-between gap-3 border-b px-4 py-3 md:min-h-[76px] md:px-10">
          <div className="flex items-center gap-2.5 md:hidden"><span className="brand-mark"><GraduationCap size={25} aria-hidden="true" /></span><span className="brand">Graduify<span className="text-primary">.</span></span></div>
          <div className="hidden items-center gap-3 text-sm md:flex"><span className="text-muted-foreground">Graduify</span><ChevronRight className="size-3.5 text-muted-foreground" aria-hidden="true" /><span className="font-medium">{current?.title ?? "Página no encontrada"}</span></div>
          <div className="flex min-w-0 items-center gap-1 md:hidden"><div className="min-w-0 text-right"><p className="max-w-28 truncate text-xs font-medium" title={profile.nombre}>{profile.nombre}</p><p className="text-[10px] text-muted-foreground">{roleLabel}</p></div><Button variant="ghost" size="icon" className="size-11 shrink-0" onClick={signOut} disabled={signingOut} aria-label="Cerrar sesión" title="Cerrar sesión"><LogOut /></Button></div>
        </header>
        <main><Outlet /></main>
      </div>
      <nav aria-label="Navegación móvil" className="mobile-nav fixed inset-x-0 bottom-0 z-20 grid border-t md:hidden" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((item) => <Button asChild variant="ghost" className="mobile-nav-item" key={item.path}><Link to={item.path} data-active={current?.path === item.path} aria-current={current?.path === item.path ? "page" : undefined}><item.icon aria-hidden="true" /><span>{item.title}</span></Link></Button>)}
      </nav>
    </div>
  );
}
