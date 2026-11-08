import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ingresar — FlotaControl" },
      { name: "description", content: "Acceso al panel de gestión de flota y logística." },
      { property: "og:title", content: "Ingresar — FlotaControl" },
      { property: "og:description", content: "Acceso al panel de gestión de flota y logística." },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-2 font-display text-lg font-semibold text-sidebar-accent-foreground">
          <Truck className="h-6 w-6 text-sidebar-primary" /> FlotaControl
        </div>
        <div>
          <h1 className="text-4xl font-semibold text-sidebar-accent-foreground">
            Su flota, bajo control.
          </h1>
          <p className="mt-3 max-w-sm text-sidebar-foreground/70">
            Conductores, vehículos y rutas en un solo panel.
          </p>
        </div>
        <p className="text-xs text-sidebar-foreground/50">© 2026 FlotaControl</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <form
          className="w-full max-w-sm space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            navigate({ to: "/dashboard" });
          }}
        >
          <div>
            <h2 className="text-2xl font-semibold">Iniciar sesión</h2>
            <p className="text-sm text-muted-foreground">Ingrese sus credenciales de administrador.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="u">Usuario</Label>
            <Input id="u" placeholder="admin" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="p">Contraseña</Label>
            <Input id="p" type="password" placeholder="••••••••" className="border-destructive" />
            <p className="text-sm font-medium text-destructive">Credenciales incorrectas</p>
          </div>
          <Button type="submit" className="w-full" size="lg">Ingresar</Button>
        </form>
      </div>
    </div>
  );
}
