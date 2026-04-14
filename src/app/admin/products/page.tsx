"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { PRODUCT_TYPE_LABELS } from "@/lib/constants";

type Product = {
  id: string;
  name: string;
  type: string;
  durationMinutes: number;
  price: number;
  isActive: boolean;
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "GLASS",
    durationMinutes: 60,
    price: 0,
    isActive: true,
  });
  const [editId, setEditId] = useState<string | null>(null);

  const fetchProducts = () => {
    fetch("/api/admin/products").then((r) => r.json()).then(setProducts).catch(() => {});
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editId ? "PUT" : "POST";
    const url = editId ? `/api/admin/products/${editId}` : "/api/admin/products";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setShowDialog(false);
    setEditId(null);
    setForm({ name: "", type: "GLASS", durationMinutes: 60, price: 0, isActive: true });
    fetchProducts();
  };

  const openEdit = (product: Product) => {
    setEditId(product.id);
    setForm({
      name: product.name,
      type: product.type,
      durationMinutes: product.durationMinutes,
      price: product.price,
      isActive: product.isActive,
    });
    setShowDialog(true);
  };

  const toggleActive = async (product: Product) => {
    await fetch(`/api/admin/products/${product.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...product, isActive: !product.isActive }),
    });
    fetchProducts();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Produkter</h1>
        <Button onClick={() => { setEditId(null); setForm({ name: "", type: "GLASS", durationMinutes: 60, price: 0, isActive: true }); setShowDialog(true); }}>
          Opret produkt
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Navn</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Varighed (min)</TableHead>
            <TableHead>Pris (DKK)</TableHead>
            <TableHead>Aktiv</TableHead>
            <TableHead>Handlinger</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell className="font-medium">{product.name}</TableCell>
              <TableCell>
                <Badge variant="outline">
                  {PRODUCT_TYPE_LABELS[product.type as keyof typeof PRODUCT_TYPE_LABELS] || product.type}
                </Badge>
              </TableCell>
              <TableCell>{product.durationMinutes} min</TableCell>
              <TableCell>{product.price.toFixed(2)} kr</TableCell>
              <TableCell>
                <Switch checked={product.isActive} onCheckedChange={() => toggleActive(product)} />
              </TableCell>
              <TableCell>
                <Button variant="outline" size="sm" onClick={() => openEdit(product)}>
                  Rediger
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editId ? "Rediger produkt" : "Opret produkt"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Navn</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(PRODUCT_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Varighed (minutter)</Label>
                <Input
                  type="number"
                  min={1}
                  value={form.durationMinutes}
                  onChange={(e) => setForm({ ...form, durationMinutes: parseInt(e.target.value) || 0 })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Pris (DKK)</Label>
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                  required
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
              <Label>Aktiv</Label>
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
