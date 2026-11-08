import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/_panel/rutas")({
  head: () => ({
    meta: [
      { title: "Asignación de Rutas — FlotaControl" },
      { name: "description", content: "Asigne conductores y vehículos activos a rutas." },
      { property: "og:title", content: "Asignación de Rutas — FlotaControl" },
      { property: "og:description", content: "Asigne conductores y vehículos activos a rutas." },
    ],
  }),
  component: Rutas,
});

const conductores = ["Carlos Ramírez", "Laura Gómez", "Andrés Torres", "Diana Morales"];
const vehiculos = ["ABC-123", "DEF-321", "MNO-654"];

function Rutas() {
  const [c, setC] = useState("");
  const [v, setV] = useState("");
  return (
    <div className="space-y-6">
      <Toaster />
      <h1 className="text-3xl font-semibold">Asignación de Rutas</h1>
      <Card className="max-w-2xl">
        <CardHeader><CardTitle className="text-lg">Nueva asignación</CardTitle></CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Conductor</Label>
            <Select value={c} onValueChange={setC}>
              <SelectTrigger className="h-14 text-base"><SelectValue placeholder="Seleccionar Conductor" /></SelectTrigger>
              <SelectContent>{conductores.map((x) => <SelectItem key={x} value={x} className="py-3">{x}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Vehículo</Label>
            <Select value={v} onValueChange={setV}>
              <SelectTrigger className="h-14 text-base"><SelectValue placeholder="Seleccionar Vehículo" /></SelectTrigger>
              <SelectContent>
                {vehiculos.map((x) => (
                  <SelectItem key={x} value={x} className="py-3">
                    <span className="font-mono font-semibold">{x}</span> <Badge variant="success" className="ml-2">[Activo]</Badge>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button size="lg" className="w-full" disabled={!c || !v} onClick={() => toast.success(`Ruta asignada: ${c} → ${v}`)}>
            Asignar Ruta
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
