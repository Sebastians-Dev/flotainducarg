import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Wrench, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/_panel/dashboard")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Panel — FlotaControl" },
      { name: "description", content: "Resumen general de la flota." },
      { property: "og:title", content: "Panel — FlotaControl" },
      { property: "og:description", content: "Resumen general de la flota." },
    ],
  }),
  component: Dashboard,
});

const stats = [
  { label: "Vehículos activos", value: 24, icon: CheckCircle2, cls: "text-success" },
  { label: "En mantenimiento", value: 3, icon: Wrench, cls: "text-warning" },
  { label: "Alertas / Inactivos", value: 2, icon: AlertTriangle, cls: "text-destructive" },
  { label: "Conductores", value: 31, icon: Users, cls: "text-primary" },
];

function Dashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Bienvenido, Admin</h1>
        <p className="text-muted-foreground">Este es el estado de su flota hoy.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="mt-1 font-display text-3xl font-semibold">{s.value}</p>
              </div>
              <s.icon className={`h-8 w-8 ${s.cls}`} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
