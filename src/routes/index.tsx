import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-2 font-display text-lg font-semibold text-sidebar-accent-foreground">
          <Truck className="h-6 w-6 text-sidebar-primary" /> Flota Inducarg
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
          onSubmit={async (e) => {
            e.preventDefault(); setBusy(true); setError("");
            try {
              const { error: failure } = await supabase.auth.signInWithPassword({ email, password });
              if (failure) setError("Correo o contraseña incorrectos.");
              else await navigate({ to: "/vehiculos" });
            } catch { setError("No se pudo iniciar sesión."); } finally { setBusy(false); }
          }}
        >
          <div>
            <h2 className="text-2xl font-semibold">Iniciar sesión</h2>
            <p className="text-sm text-muted-foreground">Acceda a sus registros de flota.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="u">Correo electrónico</Label>
            <Input id="u" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="p">Contraseña</Label>
            <Input id="p" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" size="lg" disabled={busy}>{busy ? "Ingresando…" : "Ingresar"}</Button>
        </form>
      </div>
    </div>
  );
}
