"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ORDER_STATUS_LABELS, GLASS_TYPE_LABELS, ORDER_TYPE_LABELS, TIME_SLOTS } from "@/lib/constants";

type Product = { id: string; name: string; type: string; price: number };
type OrderLine = { id: string; product: Product; quantity: number; price: number; notes: string | null };
type Order = {
  id: string;
  date: string;
  timeSlot: string;
  carReadyAt: string | null;
  carDoneBy: string | null;
  status: string;
  orderType: string;
  glassType: string | null;
  weSupplyGlass: boolean;
  address: string | null;
  licensePlate: string | null;
  carInfo: string | null;
  notes: string | null;
  isWaitingCustomer: boolean;
  isAtWorkshop: boolean;
  customer: { name: string; companyName: string | null; phone: string | null; email: string | null };
  area: { name: string } | null;
  orderLines: OrderLine[];
  glassOrder: { status: string; supplier: string | null; location: string | null } | null;
};

export default function TechnicianOrderPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showSms, setShowSms] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [smsSent, setSmsSent] = useState(false);

  const fetchOrder = () => {
    fetch(`/api/orders/${orderId}`).then((r) => r.json()).then(setOrder).catch(() => {});
  };

  useEffect(() => {
    fetchOrder();
    fetch("/api/admin/products").then((r) => r.json()).then(setProducts).catch(() => {});
  }, [orderId]);

  const completeOrder = async () => {
    await fetch(`/api/orders/${orderId}/complete`, { method: "POST" });
    fetchOrder();
  };

  const startOrder = async () => {
    await fetch(`/api/orders/${orderId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "IN_PROGRESS" }),
    });
    fetchOrder();
  };

  const addProduct = async () => {
    if (!selectedProduct) return;
    await fetch(`/api/orders/${orderId}/add-product`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: selectedProduct }),
    });
    setShowAddProduct(false);
    setSelectedProduct("");
    fetchOrder();
  };

  const sendSms = async () => {
    await fetch("/api/sms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId,
        phone: order?.customer.phone,
        message: `Vi er på vej! Forventet ankomst inden for 30 minutter.`,
      }),
    });
    setSmsSent(true);
    setTimeout(() => { setSmsSent(false); setShowSms(false); }, 2000);
  };

  if (!order) {
    return <div className="py-12 text-center text-muted-foreground">Indlæser...</div>;
  }

  const timeLabel = order.timeSlot === "CUSTOM"
    ? `${order.carReadyAt || "?"} - ${order.carDoneBy || "?"}`
    : TIME_SLOTS[order.timeSlot as keyof typeof TIME_SLOTS]?.label || order.timeSlot;

  const totalPrice = order.orderLines.reduce((sum, line) => sum + line.price * line.quantity, 0);

  return (
    <div className="mx-auto max-w-lg pb-8">
      <button onClick={() => router.back()} className="mb-4 text-sm text-muted-foreground hover:text-foreground">
        &larr; Tilbage
      </button>

      {/* Status + actions */}
      <div className="mb-4 flex items-center justify-between">
        <Badge
          variant={order.status === "COMPLETED" ? "success" : order.status === "IN_PROGRESS" ? "default" : "secondary"}
          className="text-sm"
        >
          {ORDER_STATUS_LABELS[order.status as keyof typeof ORDER_STATUS_LABELS]}
        </Badge>
        <div className="flex gap-2">
          {order.status === "PENDING" || order.status === "CONFIRMED" ? (
            <Button size="sm" onClick={startOrder}>Start opgave</Button>
          ) : null}
          {order.status === "IN_PROGRESS" && (
            <Button size="sm" onClick={completeOrder}>Marker færdig</Button>
          )}
        </div>
      </div>

      {/* Customer info */}
      <Card className="mb-3">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Kunde</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <p className="font-medium">{order.customer.companyName || order.customer.name}</p>
          {order.customer.phone && (
            <a href={`tel:${order.customer.phone}`} className="block text-sm text-primary">
              {order.customer.phone}
            </a>
          )}
          {order.area && <p className="text-sm text-muted-foreground">Område: {order.area.name}</p>}
          <div className="flex gap-2 pt-1">
            {order.isWaitingCustomer && <Badge variant="warning">Ventekunde</Badge>}
            {order.isAtWorkshop && <Badge variant="secondary">På værkstedet</Badge>}
          </div>
        </CardContent>
      </Card>

      {/* Job details */}
      <Card className="mb-3">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Opgave</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <p className="text-sm">
            <span className="text-muted-foreground">Type:</span>{" "}
            {ORDER_TYPE_LABELS[order.orderType as keyof typeof ORDER_TYPE_LABELS]}
          </p>
          {order.glassType && (
            <p className="text-sm">
              <span className="text-muted-foreground">Rude:</span>{" "}
              {GLASS_TYPE_LABELS[order.glassType as keyof typeof GLASS_TYPE_LABELS]}
            </p>
          )}
          <p className="text-sm">
            <span className="text-muted-foreground">Tidspunkt:</span> {timeLabel}
          </p>
          <p className="text-sm">
            <span className="text-muted-foreground">Dato:</span>{" "}
            {new Date(order.date).toLocaleDateString("da-DK")}
          </p>
          {order.licensePlate && (
            <p className="text-sm">
              <span className="text-muted-foreground">Nummerplade:</span> {order.licensePlate}
            </p>
          )}
          {order.carInfo && (
            <p className="text-sm">
              <span className="text-muted-foreground">Bil:</span> {order.carInfo}
            </p>
          )}
          {order.notes && (
            <p className="text-sm">
              <span className="text-muted-foreground">Noter:</span> {order.notes}
            </p>
          )}
          {order.glassOrder && (
            <div className="mt-2 rounded bg-blue-50 p-2">
              <p className="text-xs font-medium text-blue-800">
                Rudebestilling: {order.glassOrder.status === "ARRIVED" ? "Ankommet" : order.glassOrder.status === "ORDERED" ? "Bestilt" : "Afventer"}
                {order.glassOrder.location && ` - ${order.glassOrder.location}`}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Address + navigation */}
      {order.address && (
        <Card className="mb-3">
          <CardContent className="p-4">
            <p className="mb-2 text-sm font-medium">{order.address}</p>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(order.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block"
            >
              <Button variant="outline" size="sm">Naviger</Button>
            </a>
          </CardContent>
        </Card>
      )}

      {/* Products */}
      <Card className="mb-3">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base">Produkter</CardTitle>
          <Button variant="outline" size="sm" onClick={() => setShowAddProduct(true)}>
            Tilføj
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {order.orderLines.map((line) => (
              <div key={line.id} className="flex items-center justify-between text-sm">
                <span>{line.product.name} x{line.quantity}</span>
                <span className="font-medium">{(line.price * line.quantity).toFixed(0)} kr</span>
              </div>
            ))}
            <hr />
            <div className="flex items-center justify-between font-medium">
              <span>Total</span>
              <span>{totalPrice.toFixed(0)} kr</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* SMS button */}
      <Button className="w-full" variant="outline" onClick={() => setShowSms(true)}>
        Send SMS til kunde
      </Button>

      {/* Add product dialog */}
      <Dialog open={showAddProduct} onOpenChange={setShowAddProduct}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tilføj produkt</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Produkt</Label>
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger><SelectValue placeholder="Vælg produkt" /></SelectTrigger>
                <SelectContent>
                  {products.filter((p) => p.type === "ACCESSORY" || p.type === "MOUNTING").map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name} ({p.price} kr)</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button onClick={addProduct} disabled={!selectedProduct}>Tilføj</Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* SMS dialog */}
      <Dialog open={showSms} onOpenChange={setShowSms}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send SMS</DialogTitle>
          </DialogHeader>
          {smsSent ? (
            <p className="py-4 text-center text-green-600 font-medium">SMS sendt!</p>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Send besked til {order.customer.name}: &quot;Vi er på vej! Forventet ankomst inden for 30 minutter.&quot;
              </p>
              <p className="text-sm text-muted-foreground">
                Telefon: {order.customer.phone || "Ikke angivet"}
              </p>
              <DialogFooter>
                <Button onClick={sendSms} disabled={!order.customer.phone}>
                  Send SMS
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
