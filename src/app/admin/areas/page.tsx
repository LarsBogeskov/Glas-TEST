"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

type Area = {
  id: string;
  name: string;
  description: string | null;
  releaseDaysBefore: number;
  _count: { users: number; schedules: number };
};

export default function AreasPage() {
  const [areas, setAreas] = useState<Area[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", releaseDaysBefore: 3 });
  const [editId, setEditId] = useState<string | null>(null);

  const fetchAreas = () => {
    fetch("/api/admin/areas").then((r) => r.json()).then(setAreas).catch(() => {});
  };

  useEffect(() => { fetchAreas(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editId ? "PUT" : "POST";
    const url = editId ? `/api/admin/areas/${editId}` : "/api/admin/areas";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setShowDialog(false);
    setEditId(null);
    setForm({ name: "", description: "", releaseDaysBefore: 3 });
    fetchAreas();
  };

  const openEdit = (area: Area) => {
    setEditId(area.id);
    setForm({
      name: area.name,
      description: area.description || "",
      releaseDaysBefore: area.releaseDaysBefore,
    });
    setShowDialog(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Er du sikker på at du vil slette dette område?")) return;
    await fetch(`/api/admin/areas/${id}`, { method: "DELETE" });
    fetchAreas();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Områder</h1>
        <Button onClick={() => { setEditId(null); setForm({ name: "", description: "", releaseDaysBefore: 3 }); setShowDialog(true); }}>
          Opret område
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Navn</TableHead>
            <TableHead>Beskrivelse</TableHead>
            <TableHead>Frigiv dage før</TableHead>
            <TableHead>Kunder</TableHead>
            <TableHead>Handlinger</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {areas.map((area) => (
            <TableRow key={area.id}>
              <TableCell className="font-medium">{area.name}</TableCell>
              <TableCell>{area.description || "-"}</TableCell>
              <TableCell>{area.releaseDaysBefore} dage</TableCell>
              <TableCell>{area._count?.users ?? 0}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Link href={`/admin/areas/${area.id}/schedule`}>
                    <Button variant="outline" size="sm">Vagtplan</Button>
                  </Link>
                  <Button variant="outline" size="sm" onClick={() => openEdit(area)}>
                    Rediger
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(area.id)}>
                    Slet
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editId ? "Rediger område" : "Opret område"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Navn</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label>Beskrivelse</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Frigiv ubrugte tider X dage før</Label>
              <Input
                type="number"
                min={0}
                value={form.releaseDaysBefore}
                onChange={(e) => setForm({ ...form, releaseDaysBefore: parseInt(e.target.value) || 0 })}
              />
              <p className="text-xs text-muted-foreground">
                Antal dage før en dato, hvor ubrugte tider frigives til andre områder
              </p>
            </div>
            <DialogFooter>
              <Button type="submit">{editId ? "Gem ændringer" : "Opret"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
