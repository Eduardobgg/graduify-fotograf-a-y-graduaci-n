import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { GraduationCap, PanelLeftClose, PanelLeftOpen, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { navigation } from "./navigation";

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const current = navigation.find((item) => item.path === pathname);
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
            {navigation.map((item) => <Button asChild variant="ghost" className="app-nav" key={item.path}>
              <Link to={item.path} data-active={pathname === item.path} aria-current={pathname === item.path ? "page" : undefined} title={collapsed ? item.title : undefined} aria-label={item.title}>
                <item.icon aria-hidden="true" />{!collapsed && <span>{item.title}</span>}
              </Link>
            </Button>)}
          </div>
        </nav>
        <div className="sidebar-rule mx-5 border-t py-5">
          <Button variant="ghost" className="sidebar-toggle h-11 w-full" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Expandir menú" : "Contraer menú"} title={collapsed ? "Expandir menú" : "Contraer menú"}>
            {collapsed ? <PanelLeftOpen /> : <><PanelLeftClose /><span className="text-xs">Contraer menú</span></>}
          </Button>
        </div>
      </aside>
      <div className="min-w-0 flex-1 pb-20 md:pb-0">
        <header className="page-header flex h-20 items-center border-b px-5 md:h-[76px] md:px-10">
          <div className="flex items-center gap-2.5 md:hidden"><span className="brand-mark"><GraduationCap size={25} aria-hidden="true" /></span><span className="brand">Graduify<span className="text-primary">.</span></span></div>
          <div className="hidden items-center gap-3 text-sm md:flex"><span className="text-muted-foreground">Graduify</span><ChevronRight className="size-3.5 text-muted-foreground" aria-hidden="true" /><span className="font-medium">{current?.title ?? "Página no encontrada"}</span></div>
        </header>
        <main><Outlet /></main>
      </div>
      <nav aria-label="Navegación móvil" className="mobile-nav fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t md:hidden">
        {navigation.map((item) => <Button asChild variant="ghost" className="mobile-nav-item" key={item.path}><Link to={item.path} data-active={pathname === item.path} aria-current={pathname === item.path ? "page" : undefined}><item.icon aria-hidden="true" /><span>{item.title}</span></Link></Button>)}
      </nav>
    </div>
  );
}
