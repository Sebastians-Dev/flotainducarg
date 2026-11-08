import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { vehiclesQuery, assignmentsQuery, finishRoute } from "@/lib/fleet-queries";
import { kmText, maintenanceDue, validateOdometer, vehicleActive } from "@/lib/fleet";

export const Route = createFileRoute("/_panel/rutas")({
  ssr: false,
  loader: async ({ context }) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return false;
    await Promise.all([context.queryClient.ensureQueryData(vehiclesQuery), context.queryClient.ensureQueryData(assignmentsQuery)]);
    return true;
  },
  errorComponent: () => <p role="alert">No se pudieron cargar las rutas. Intente recargar la página.</p>,
  notFoundComponent: () => <p>Rutas no disponibles.</p>,
  head: () => ({ meta: [
    { title: "Asignación de Rutas — FlotaControl" },
    { name: "description", content: "Registro de rutas, conductores, vehículos y kilometraje." },
    { property: "og:title", content: "Asignación de Rutas — FlotaControl" },
    { property: "og:description", content: "Registro de rutas, conductores, vehículos y kilometraje." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => Route.useLoaderData() ? <Rutas /> : <Link to="/">Iniciar sesión para ver las rutas</Link>,
});
const conductores = ["Carlos Ramírez", "Laura Gómez", "Andrés Torres", "Diana Morales"];
const rutas = ["Bogotá → Medellín", "Bogotá → Cali", "Medellín → Cartagena", "Cali → Pasto"];
function Rutas() {
  const [c, setC] = useState(""); const [v, setV] = useState(""); const [r, setR] = useState(""); const [km, setKm] = useState("");
  const { data: vehicles } = useSuspenseQuery(vehiclesQuery);
  const { data: list } = useSuspenseQuery(assignmentsQuery);
  const queryClient = useQueryClient();
  const selected = vehicles.find((x) => x.id === v);
  const active = vehicles.filter((x) => vehicleActive(x, format(new Date(), "yyyy-MM-dd")));
  const valid = !!c && !!r && !!selected && active.some((x) => x.id === v) && km !== "" && validateOdometer(Number(km), selected.mileage);
  const finish = useMutation({
    mutationFn: finishRoute,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: assignmentsQuery.queryKey });
      toast.success("El vehículo terminó la ruta");
    },
    onError: () => toast.error("No se pudo terminar la ruta. Intente nuevamente."),
  });
  const assign = useMutation({
    mutationFn: async () => {
      if (!selected || !valid) throw new Error("Datos inválidos");
      const { error } = await supabase.from("fleet_assignments").insert({ driver: c, vehicle_id: v, plate: selected.plate, route: r, mileage: Number(km) });
      if (error) throw error;
      return maintenanceDue({ ...selected, mileage: Number(km) });
    },
    onSuccess: async (due) => {
      await Promise.all([queryClient.invalidateQueries({ queryKey: vehiclesQuery.queryKey }), queryClient.invalidateQueries({ queryKey: assignmentsQuery.queryKey })]);
      setC(""); setV(""); setR(""); setKm(""); toast.success("Ruta y kilometraje registrados");
      if (due) toast.warning("El vehículo alcanzó el kilometraje de mantenimiento.");
    },
    onError: () => toast.error("No se pudo asignar. Revise el kilometraje y el estado del vehículo."),
  });
  return <div className="space-y-6">
    <h1 className="text-3xl font-semibold">Asignación de Rutas</h1>
    <section className="max-w-2xl space-y-5">
      <h2 className="text-lg font-semibold">Nueva asignación</h2>
      <div className="space-y-2"><Label>Conductor</Label><Select value={c} onValueChange={setC}><SelectTrigger className="h-14 text-base" aria-label="Conductor"><SelectValue placeholder="Seleccionar Conductor" /></SelectTrigger><SelectContent>{conductores.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select></div>
      <div className="space-y-2"><Label>Vehículo</Label><Select value={v} onValueChange={(id) => { setV(id); const vehicle = vehicles.find((x) => x.id === id); setKm(vehicle ? String(vehicle.mileage) : ""); }}><SelectTrigger className="h-14 text-base" aria-label="Vehículo"><SelectValue placeholder="Seleccionar Vehículo" /></SelectTrigger><SelectContent>{active.map((x) => <SelectItem key={x.id} value={x.id}><span className="font-mono font-semibold">{x.plate}</span><Badge variant="success" className="ml-2">Activo</Badge></SelectItem>)}</SelectContent></Select>{active.length === 0 && <p className="text-sm text-muted-foreground">No hay vehículos activos disponibles.</p>}</div>
      <div className="space-y-2"><Label>Ruta</Label><Select value={r} onValueChange={setR}><SelectTrigger className="h-14 text-base" aria-label="Ruta"><SelectValue placeholder="Seleccionar Ruta" /></SelectTrigger><SelectContent>{rutas.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select></div>
      <div className="space-y-2"><Label htmlFor="assignment-km">Kilometraje actual del vehículo (km) *</Label><Input id="assignment-km" type="number" step="1" min={selected?.mileage ?? 0} value={km} disabled={!selected} onChange={(e) => setKm(e.target.value)} />
        {selected && <p className="text-sm text-muted-foreground">Último registro: {kmText(selected.mileage)} · Mantenimiento: {kmText(selected.next_maintenance)}</p>}
        {selected && km !== "" && !validateOdometer(Number(km), selected.mileage) && <p role="alert" className="text-sm text-destructive">El kilometraje debe ser entero y no menor al último registro.</p>}
        {selected && Number(km) >= selected.next_maintenance && <p role="alert" className="text-sm font-medium text-warning-foreground">Mantenimiento requerido al registrar este kilometraje.</p>}
      </div>
      <Button size="lg" className="w-full" disabled={!valid || assign.isPending} onClick={() => assign.mutate()}>{assign.isPending ? "Guardando…" : "Asignar Ruta"}</Button>
    </section>
    <section className="space-y-3"><h2 className="text-lg font-semibold">Rutas asignadas</h2><div className="overflow-x-auto rounded-md border bg-card"><Table><TableHeader><TableRow><TableHead>Conductor</TableHead><TableHead>Vehículo</TableHead><TableHead>Ruta</TableHead><TableHead>Kilometraje registrado</TableHead><TableHead>Fecha</TableHead><TableHead>Estado</TableHead><TableHead className="text-right">Acciones</TableHead></TableRow></TableHeader><TableBody>
      {list.length === 0 && <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">No hay rutas asignadas.</TableCell></TableRow>}
      {list.map((a) => <TableRow key={a.id}><TableCell className="font-medium">{a.driver}</TableCell><TableCell className="whitespace-nowrap font-mono font-semibold">{a.plate}</TableCell><TableCell>{a.route}</TableCell><TableCell>{kmText(a.mileage)}</TableCell><TableCell>{format(new Date(a.assigned_at), "dd/MM/yyyy HH:mm")}</TableCell><TableCell>{a.completed_at ? <div className="space-y-1"><Badge variant="success">Terminada</Badge><p className="text-xs text-muted-foreground">{format(new Date(a.completed_at), "dd/MM/yyyy HH:mm")}</p></div> : <Badge variant="outline">En curso</Badge>}</TableCell><TableCell className="text-right">{!a.completed_at && <Button size="sm" disabled={finish.isPending} onClick={() => finish.mutate(a.id)}><CheckCircle2 />{finish.isPending && finish.variables === a.id ? "Terminando…" : "Terminar ruta"}</Button>}</TableCell></TableRow>)}
    </TableBody></Table></div></section>
  </div>;
}
