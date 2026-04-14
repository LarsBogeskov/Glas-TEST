"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GLASS_TYPE_LABELS, GLASS_ORDER_STATUS_LABELS } from "@/lib/constants";

type GlassOrderItem = {
  id: string;
  glassType: string;
  supplier: string | null;
  supplierFreeText: string | null;
  status: string;
  location: string | null;
  orderedAt: string | null;
  arrivedAt: string | null;
  order: {
    id: string;
    date: string;
    licensePlate: string | null;
    carInfo: string | null;
    customer: { name: string; companyName: string | null };
  };
};

export default function GlassOrdersPage() {
  const [glassOrders, setGlassOrders] = useState<GlassOrderItem[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<GlassOrderItem | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({
    supplier: "",
    supplierFreeText: "",
    location: "",
    status: "",
  });

  const fetchOrders = () => {
    fetch("/api/glass-orders")
      .then((r) => r.json())
      .then(setGlassOrders)
      .catch(() => {});
  };

  useEffect(() => { fetchOrders(); }, []);

  const openUpdate = (order: GlassOrderItem) => {
    setSelectedOrder(order);
    setForm({
      supplier: order.supplier || "",
      supplierFreeText: order.supplierFreeText || "",
      location: order.location || "",
      status: order.status,
    });
    setShowDialog(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    await fetch(`/api/glass-orders/${selectedOrder.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setShowDialog(false);
    setSelectedOrder(null);
    fetchOrders();
  };

  const filterByStatus = (status: string) =>
    status === "ALL" ? glassOrders : glassOrders.filter((o) => o.status === status);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Rudebestilling</h1>

      <Tabs defaultValue="PENDING">
        <TabsList>
          <TabsTrigger value="ALL">Alle ({glassOrders.length})</TabsTrigger>
          <TabsTrigger value="PENDING">
            Afventer ({glassOrders.filter((o) => o.status === "PENDING").length})
          </TabsTrigger>
          <TabsTrigger value="ORDERED">
            Bestilt ({glassOrders.filter((o) => o.status === "ORDERED").length})
          </TabsTrigger>
          <TabsTrigger value="ARRIVED">
            Ankommet ({glassOrders.filter((o) => o.status === "ARRIVED").length})
          </TabsTrigger>
        </TabsList>

        {["ALL", "PENDING", "ORDERED", "ARRIVED"].map((tab) => (
          <TabsContent key={tab} value={tab}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dato</TableHead>
                  <TableHead>Kunde</TableHead>
                  <TableHead>Bil</TableHead>
                  <TableHead>Rudetype</TableHead>
                  <TableHead>Leverandør</TableHead>
                  <TableHead>Lokation</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Handlinger</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filterByStatus(tab).map((go) => (
                  <TableRow key={go.id}>
                    <TableCell>
                      {new Date(go.order.date).toLocaleDateString("da-DK")}
                    </TableCell>
                    <TableCell>
                      {go.order.customer.companyName || go.order.customer.name}
                    </TableCell>
                    <TableCell>
                      {go.order.licensePlate || "-"}
                      {go.order.carInfo && (
                        <span className="block text-xs text-muted-foreground">{go.order.carInfo}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {GLASS_TYPE_LABELS[go.glassType as keyof typeof GLASS_TYPE_LABELS]}
                    </TableCell>
                    <TableCell>
                      {go.supplier === "OTHER"
                        ? go.supplierFreeText || "Anden"
                        : go.supplier || "-"}
                    </TableCell>
                    <TableCell>{go.location || "-"}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          go.status === "ARRIVED"
                            ? "success"
                            : go.status === "ORDERED"
                              ? "default"
                              : "warning"
                        }
                      >
                        {GLASS_ORDER_STATUS_LABELS[go.status as keyof typeof GLASS_ORDER_STATUS_LABELS]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" onClick={() => openUpdate(go)}>
                        Opdater
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>
        ))}
      </Tabs>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Opdater rudebestilling</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(GLASS_ORDER_STATUS_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Leverandør</Label>
              <Select value={form.supplier} onValueChange={(v) => setForm({ ...form, supplier: v })}>
                <SelectTrigger><SelectValue placeholder="Vælg leverandør" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="AGC">AGC</SelectItem>
                  <SelectItem value="PILKINGTON">Pilkington</SelectItem>
                  <SelectItem value="OTHER">Anden</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {form.supplier === "OTHER" && (
              <div className="space-y-2">
                <Label>Leverandør (fritekst)</Label>
                <Input
                  value={form.supplierFreeText}
                  onChange={(e) => setForm({ ...form, supplierFreeText: e.target.value })}
                  placeholder="Angiv leverandør"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label>Leveringslokation</Label>
              <Input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Hvor leveres ruden?"
              />
            </div>
            <DialogFooter>
              <Button type="submit">Gem</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
