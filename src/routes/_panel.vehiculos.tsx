import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { AlertTriangle, Pencil, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { vehiclesQuery } from "@/lib/fleet-queries";
import { kmText, maintenanceDue, mileageSchema, thresholdSchema, type Vehicle } from "@/lib/fleet";

export const Route = createFileRoute("/_panel/vehiculos")({
  ssr: false,
  loader: async ({ context }) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return false;
    await context.queryClient.ensureQueryData(vehiclesQuery);
    return true;
  },
  errorComponent: () => <p role="alert">No se pudo cargar el inventario. Intente recargar la página.</p>,
  notFoundComponent: () => <p>Inventario no disponible.</p>,
  head: () => ({ meta: [
    { title: "Vehículos — FlotaControl" },
    { name: "description", content: "Inventario de vehículos, kilometraje y avisos de mantenimiento." },
    { property: "og:title", content: "Vehículos — FlotaControl" },
    { property: "og:description", content: "Inventario de vehículos, kilometraje y avisos de mantenimiento." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => Route.useLoaderData() ? <Vehiculos /> : <Link to="/">Iniciar sesión para ver el inventario</Link>,
});

function Vehiculos() {
  const { data: rows } = useSuspenseQuery(vehiclesQuery);
  const queryClient = useQueryClient();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Vehicle>();
  const [plate, setPlate] = useState("");
  const [soat, setSoat] = useState("");
  const [km, setKm] = useState("");
  const [limit, setLimit] = useState("10000");
  const [interval, setInterval] = useState("10000");
  const [open, setOpen] = useState(false);
  const valid = plate.trim() && soat && km !== "" && mileageSchema.safeParse(Number(km)).success && thresholdSchema.safeParse(Number(limit)).success && thresholdSchema.safeParse(Number(interval)).success && (!editing || Number(km) >= editing.mileage);
  const save = useMutation({
    mutationFn: async () => {
      const values = { plate: plate.trim().toUpperCase(), soat, mileage: mileageSchema.parse(Number(km)), next_maintenance: thresholdSchema.parse(Number(limit)), maintenance_interval: thresholdSchema.parse(Number(interval)) };
      const { error } = editing ? await supabase.from("fleet_vehicles").update(values).eq("id", editing.id) : await supabase.from("fleet_vehicles").insert(values);
      if (error) throw error;
    },
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: vehiclesQuery.queryKey }); setOpen(false); toast.success("Vehículo guardado"); },
    onError: () => toast.error("No se pudo guardar. Revise la placa y el kilometraje."),
  });
  const complete = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.rpc("complete_vehicle_maintenance", { vehicle_id: id }); if (error) throw error; },
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: vehiclesQuery.queryKey }); toast.success("Mantenimiento registrado"); },
    onError: () => toast.error("No se pudo registrar el mantenimiento."),
  });
  const edit = (v?: Vehicle) => {
    setEditing(v); setPlate(v?.plate ?? ""); setSoat(v?.soat ?? ""); setKm(String(v?.mileage ?? 0)); setLimit(String(v?.next_maintenance ?? 10000)); setInterval(String(v?.maintenance_interval ?? 10000)); setOpen(true);
  };
  const shown = rows.filter((r) => r.plate.toLowerCase().includes(q.toLowerCase()));
  const today = format(new Date(), "yyyy-MM-dd");
  const pending = rows.filter(maintenanceDue);
  return <div className="space-y-6">
    <h1 className="text-3xl font-semibold">Inventario de Vehículos</h1>
    {pending.length > 0 && <div role="alert" className="flex gap-3 rounded-md border border-warning bg-warning/15 p-4"><AlertTriangle className="h-5 w-5 shrink-0" /><div><p className="font-semibold">Mantenimiento pendiente</p><p className="text-sm">{pending.map((r) => `${r.plate}: ${kmText(r.mileage)} (límite ${kmText(r.next_maintenance)})`).join(" · ")}</p></div></div>}
    <div className="flex flex-wrap items-end gap-4">
      <div className="min-w-48 flex-1 space-y-2"><Label htmlFor="search-plate">Buscar</Label><div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input id="search-plate" className="pl-9" placeholder="Buscar por placa (Ej. ABC-123)" value={q} onChange={(e) => setQ(e.target.value)} /></div></div>
      <Button size="lg" onClick={() => edit()}><Plus />Agregar nuevo vehículo</Button>
    </div>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>{editing ? `Editar ${editing.plate}` : "Nuevo vehículo"}</DialogTitle></DialogHeader>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (valid) save.mutate(); }}>
        <div className="space-y-2"><Label htmlFor="plate">Placa *</Label><Input id="plate" value={plate} onChange={(e) => setPlate(e.target.value)} required /></div>
        <div className="space-y-2"><Label htmlFor="soat">Fecha de SOAT *</Label><Input id="soat" type="date" value={soat} onChange={(e) => setSoat(e.target.value)} required /></div>
        <div className="space-y-2"><Label htmlFor="odometer">Kilometraje actual (km) *</Label><Input id="odometer" min={editing?.mileage ?? 0} step="1" type="number" value={km} onChange={(e) => setKm(e.target.value)} required /></div>
        <div className="space-y-2"><Label htmlFor="service-limit">Avisar mantenimiento al llegar a (km) *</Label><Input id="service-limit" type="number" min="1" step="1" value={limit} onChange={(e) => setLimit(e.target.value)} required /></div>
        <div className="space-y-2"><Label htmlFor="service-interval">Intervalo entre mantenimientos (km) *</Label><Input id="service-interval" type="number" min="1" step="1" value={interval} onChange={(e) => setInterval(e.target.value)} required /></div>
        <DialogFooter><Button type="submit" disabled={!valid || save.isPending}>{save.isPending ? "Guardando…" : "Guardar"}</Button></DialogFooter>
      </form>
    </DialogContent></Dialog>
    <div className="overflow-x-auto rounded-md border bg-card"><Table><TableHeader><TableRow><TableHead>Placa</TableHead><TableHead>Vencimiento SOAT</TableHead><TableHead>Kilometraje</TableHead><TableHead>Próximo mantenimiento</TableHead><TableHead>Estado</TableHead><TableHead className="text-right">Acciones</TableHead></TableRow></TableHeader><TableBody>
      {shown.length === 0 && <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">No hay vehículos registrados.</TableCell></TableRow>}
      {shown.map((v) => <TableRow key={v.id} className={v.soat < today ? "bg-destructive/5" : undefined}>
        <TableCell className="font-mono font-semibold">{v.plate}</TableCell>
        <TableCell className={v.soat < today ? "text-destructive" : undefined}>{format(new Date(`${v.soat}T12:00:00`), "dd/MM/yyyy")}{v.soat < today && " (vencido)"}</TableCell>
        <TableCell>{kmText(v.mileage)}</TableCell><TableCell className={maintenanceDue(v) ? "font-semibold" : undefined}>{kmText(v.next_maintenance)}</TableCell>
        <TableCell><div className="flex flex-wrap gap-1">{v.soat < today && <Badge variant="destructive">Inactivo</Badge>}{maintenanceDue(v) && <Badge variant="warning">Requiere Mantenimiento</Badge>}{v.soat >= today && !maintenanceDue(v) && <Badge variant="success">Activo</Badge>}</div></TableCell>
        <TableCell><div className="flex flex-wrap justify-end gap-2"><Button size="icon" variant="ghost" aria-label={`Editar ${v.plate}`} title="Editar vehículo y aviso de mantenimiento" onClick={() => edit(v)}><Pencil /></Button>{maintenanceDue(v) && <Button size="sm" disabled={complete.isPending} onClick={() => complete.mutate(v.id)}>Mantenimiento Listo</Button>}</div></TableCell>
      </TableRow>)}
    </TableBody></Table></div>
  </div>;
}
