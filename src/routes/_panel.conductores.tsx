import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/_panel/conductores")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Conductores — FlotaControl" },
      { name: "description", content: "Registro y gestión de conductores." },
      { property: "og:title", content: "Conductores — FlotaControl" },
      { property: "og:description", content: "Registro y gestión de conductores." },
    ],
  }),
  component: Conductores,
});

const initial = [
  { nombre: "Carlos Ramírez", cedula: "1.020.345.678" },
  { nombre: "Laura Gómez", cedula: "52.876.123" },
  { nombre: "Andrés Torres", cedula: "80.456.912" },
  { nombre: "Diana Morales", cedula: "1.015.678.234" },
];

function Conductores() {
  const [rows, setRows] = useState(initial);
  const [nombre, setNombre] = useState("");
  const [cedula, setCedula] = useState("");
  const valid = nombre.trim() && cedula.trim();
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Gestión de Conductores</h1>
      <Card>
        <CardHeader><CardTitle className="text-lg">Nuevo conductor</CardTitle></CardHeader>
        <CardContent>
          <form
            className="grid items-end gap-4 md:grid-cols-[1fr_1fr_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              if (!valid) return;
              setRows([{ nombre, cedula }, ...rows]);
              setNombre("");
              setCedula("");
            }}
          >
            <div className="space-y-2"><Label>Nombre *</Label><Input value={nombre} onChange={(e) => setNombre(e.target.value)} /></div>
            <div className="space-y-2"><Label>Cédula *</Label><Input value={cedula} onChange={(e) => setCedula(e.target.value)} /></div>
            <Button type="submit" disabled={!valid}>Guardar</Button>
          </form>
        </CardContent>
      </Card>
      <Card>
        <Table>
          <TableHeader><TableRow><TableHead>Nombre</TableHead><TableHead>Cédula</TableHead></TableRow></TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.cedula}><TableCell className="font-medium">{r.nombre}</TableCell><TableCell>{r.cedula}</TableCell></TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
