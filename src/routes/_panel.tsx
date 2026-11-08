import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { LayoutDashboard, LogOut, Route as RouteIcon, Truck, Users } from "lucide-react";

export const Route = createFileRoute("/_panel")({ component: PanelLayout });

const links = [
  { to: "/dashboard", label: "Inicio", icon: LayoutDashboard },
  { to: "/conductores", label: "Conductores", icon: Users },
  { to: "/vehiculos", label: "Vehículos", icon: Truck },
  { to: "/rutas", label: "Asignación de Rutas", icon: RouteIcon },
] as const;

function PanelLayout() {
  return (
    <div className="flex min-h-screen w-full">
      <aside className="flex w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground">
        <div className="flex items-center gap-2 px-6 py-6 font-display text-lg font-semibold text-sidebar-accent-foreground">
          <Truck className="h-6 w-6 text-sidebar-primary" /> FlotaControl
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors hover:bg-sidebar-accent"
              activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground font-medium" }}
            >
              <l.icon className="h-4 w-4" /> {l.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-sidebar-border p-3">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-sidebar-accent"
          >
            <LogOut className="h-4 w-4" /> Cerrar Sesión
          </Link>
        </div>
      </aside>
      <main className="flex-1 overflow-x-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}
