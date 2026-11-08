import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { AlertTriangle, CalendarIcon, Pencil, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_panel/vehiculos")({
  head: () => ({
    meta: [
      { title: "Vehículos — FlotaControl" },
      { name: "description", content: "Inventario de vehículos, SOAT y mantenimiento." },
      { property: "og:title", content: "Vehículos — FlotaControl" },
      { property: "og:description", content: "Inventario de vehículos, SOAT y mantenimiento." },
    ],
  }),
  component: Vehiculos,
});

type Estado = "activo" | "inactivo" | "mantenimiento";
type V = { placa: string; soat: string; km: string; estado: Estado };

const initial: V[] = [
  { placa: "ABC-123", soat: "15/08/2027", km: "4,200 km", estado: "activo" },
  { placa: "XYZ-789", soat: "02/10/2026", km: "6,850 km", estado: "inactivo" },
  { placa: "JKL-456", soat: "30/03/2027", km: "10,500 km", estado: "mantenimiento" },
];

function Vehiculos() {
  const [rows, setRows] = useState(initial);
  const [q, setQ] = useState("");
  const [placa, setPlaca] = useState("");
  const [date, setDate] = useState<Date>();
  const shown = rows.filter((r) => r.placa.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Inventario de Vehículos</h1>
      <Card>
        <CardContent className="grid items-end gap-4 p-6 lg:grid-cols-[1.2fr_auto_1fr]">
          <div className="space-y-2">
            <Label>Buscar</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Buscar por placa (Ej. ABC-123)" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>
          <div className="hidden h-10 w-px bg-border lg:block" />
          <form
            className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              if (!placa || !date) return;
              setRows([...rows, { placa: placa.toUpperCase(), soat: format(date, "dd/MM/yyyy"), km: "0 km", estado: "activo" }]);
              setPlaca("");
              setDate(undefined);
            }}
          >
            <div className="space-y-2"><Label>Placa</Label><Input placeholder="ABC-123" value={placa} onChange={(e) => setPlaca(e.target.value)} /></div>
            <div className="space-y-2">
              <Label>Fecha de SOAT</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button type="button" variant="outline" className={cn("w-full justify-start font-normal", !date && "text-muted-foreground")}>
                    <CalendarIcon /> {date ? format(date, "dd/MM/yyyy") : "dd/mm/aaaa"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={date} onSelect={setDate} locale={es} initialFocus className="p-3 pointer-events-auto" />
                </PopoverContent>
              </Popover>
            </div>
            <Button type="submit">Guardar</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Placa</TableHead><TableHead>Vencimiento SOAT</TableHead><TableHead>Kilometraje</TableHead><TableHead>Estado</TableHead><TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((r) => (
              <TableRow key={r.placa} className={r.estado === "inactivo" ? "bg-destructive/5" : undefined}>
                <TableCell className="font-mono font-semibold">
                  <span className="flex items-center gap-2">
                    {r.estado === "inactivo" && <AlertTriangle className="h-4 w-4 text-destructive" />}
                    {r.placa}
                  </span>
                </TableCell>
                <TableCell className={r.estado === "inactivo" ? "font-medium text-destructive" : undefined}>
                  {r.soat}{r.estado === "inactivo" && " (vencido)"}
                </TableCell>
                <TableCell className={r.estado === "mantenimiento" ? "font-semibold" : undefined}>{r.km}</TableCell>
                <TableCell>
                  {r.estado === "activo" && <Badge variant="success">Activo</Badge>}
                  {r.estado === "inactivo" && <Badge variant="destructive">Inactivo</Badge>}
                  {r.estado === "mantenimiento" && <Badge variant="warning">Requiere Mantenimiento</Badge>}
                </TableCell>
                <TableCell className="text-right">
                  {r.estado === "inactivo" && (
                    <Button size="icon" variant="ghost" aria-label="Editar"><Pencil /></Button>
                  )}
                  {r.estado === "mantenimiento" && (
                    <Button size="sm" onClick={() => setRows(rows.map((x) => (x.placa === r.placa ? { ...x, km: "0 km", estado: "activo" } : x)))}>
                      Mantenimiento Listo
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
