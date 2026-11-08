import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, LogOut, Route as RouteIcon, Truck, Users } from "lucide-react";

export const Route = createFileRoute("/_panel")({ component: PanelLayout });

const links = [
  { to: "/dashboard", label: "Inicio", icon: LayoutDashboard },
  { to: "/conductores", label: "Conductores", icon: Users },
  { to: "/vehiculos", label: "Vehículos", icon: Truck },
  { to: "/rutas", label: "Asignación de Rutas", icon: RouteIcon },
] as const;

function PanelLayout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const signOut = async () => {
    await queryClient.cancelQueries(); queryClient.clear();
    await supabase.auth.signOut(); await navigate({ to: "/", replace: true });
  };
  return (
    <div className="flex min-h-screen w-full flex-col md:flex-row">
      <aside className="flex w-full shrink-0 flex-col md:w-64 bg-sidebar text-sidebar-foreground">
        <div className="flex items-center gap-2 px-6 py-6 font-display text-lg font-semibold text-sidebar-accent-foreground">
          <Truck className="h-6 w-6 text-sidebar-primary" /> Flota Inducarg
        </div>
        <nav className="flex flex-wrap gap-1 px-3 md:block md:flex-1 md:space-y-1">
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
          <Button variant="ghost" onClick={signOut} className="w-full justify-start text-destructive"><LogOut className="h-4 w-4" /> Cerrar Sesión</Button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 overflow-x-auto p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
