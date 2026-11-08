import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import "@lovable.dev/cloud-auth-js/styles.css";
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
  const social = async (provider: "google" | "lovable") => {
    setBusy(true); setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
      if (result.error) { setError("No se pudo iniciar sesión."); return; }
      if (!result.redirected) await navigate({ to: "/vehiculos" });
    } catch { setError("No se pudo iniciar sesión."); } finally { setBusy(false); }
  };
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
          <Button type="button" variant="outline" className="w-full" disabled={busy} onClick={() => social("google")}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
            Continuar con Google
          </Button>
          <Button type="button" className="lovable-auth-button w-full" disabled={busy} onClick={() => social("lovable")}>Continue with Lovable</Button>
        </form>
      </div>
    </div>
  );
}
