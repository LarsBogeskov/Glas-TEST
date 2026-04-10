"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ORDER_STATUS_LABELS, ORDER_TYPE_LABELS, GLASS_TYPE_LABELS, TIME_SLOTS } from "@/lib/constants";

type Employee = { id: string; name: string };
type Order = {
  id: string;
  date: string;
  timeSlot: string;
  status: string;
  orderType: string;
  glassType: string | null;
  address: string | null;
  licensePlate: string | null;
  isWaitingCustomer: boolean;
  customer: { name: string; companyName: string | null; phone: string | null };
  employee: { name: string } | null;
  employeeId: string | null;
  area: { name: string } | null;
  orderLines: { product: { name: string }; quantity: number }[];
};

export default function RoutesPage() {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  const fetchData = () => {
    Promise.all([
      fetch(`/api/orders?date=${date}`).then((r) => r.json()),
      fetch("/api/admin/employees").then((r) => r.json()),
    ]).then(([ordersData, empData]) => {
      setOrders(ordersData);
      setEmployees(empData);
    });
  };

  useEffect(() => { fetchData(); }, [date]);

  const assignEmployee = async (orderId: string, employeeId: string) => {
    await fetch(`/api/orders/${orderId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employeeId }),
    });
    fetchData();
  };

  const generateRoutes = async () => {
    await fetch("/api/routes/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date }),
    });
    fetchData();
  };

  // Group orders by employee
  const grouped: Record<string, Order[]> = { unassigned: [] };
  employees.forEach((e) => { grouped[e.id] = []; });

  orders.forEach((order) => {
    if (order.employeeId && grouped[order.employeeId]) {
      grouped[order.employeeId].push(order);
    } else {
      grouped.unassigned.push(order);
    }
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Ruter & Planlægning</h1>
        <div className="flex items-center gap-4">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-44" />
          <Button onClick={generateRoutes}>Generer ruter</Button>
        </div>
      </div>

      {grouped.unassigned.length > 0 && (
        <div className="mb-6">
          <h2 className="mb-3 text-lg font-semibold text-destructive">Ikke tildelt ({grouped.unassigned.length})</h2>
          <div className="space-y-2">
            {grouped.unassigned.map((order) => (
              <OrderCard key={order.id} order={order} employees={employees} onAssign={assignEmployee} />
            ))}
          </div>
        </div>
      )}

      {employees.map((emp) => {
        const empOrders = grouped[emp.id] || [];
        return (
          <div key={emp.id} className="mb-6">
            <h2 className="mb-3 text-lg font-semibold">
              {emp.name} ({empOrders.length} opgaver)
            </h2>
            {empOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground">Ingen opgaver</p>
            ) : (
              <div className="space-y-2">
                {empOrders.map((order) => (
                  <OrderCard key={order.id} order={order} employees={employees} onAssign={assignEmployee} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function OrderCard({
  order,
  employees,
  onAssign,
}: {
  order: Order;
  employees: Employee[];
  onAssign: (orderId: string, employeeId: string) => void;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="font-medium">{order.customer.companyName || order.customer.name}</p>
              <Badge variant="outline">
                {ORDER_TYPE_LABELS[order.orderType as keyof typeof ORDER_TYPE_LABELS]}
              </Badge>
              {order.isWaitingCustomer && <Badge variant="warning">Venter</Badge>}
              <Badge
                variant={order.status === "COMPLETED" ? "success" : order.status === "IN_PROGRESS" ? "default" : "secondary"}
              >
                {ORDER_STATUS_LABELS[order.status as keyof typeof ORDER_STATUS_LABELS]}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {order.glassType ? GLASS_TYPE_LABELS[order.glassType as keyof typeof GLASS_TYPE_LABELS] : ""} &middot;{" "}
              {TIME_SLOTS[order.timeSlot as keyof typeof TIME_SLOTS]?.label || order.timeSlot} &middot;{" "}
              {order.address || "Ingen adresse"} &middot; {order.licensePlate || ""}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Produkter: {order.orderLines.map((l) => l.product.name).join(", ") || "Ingen"}
            </p>
          </div>
          <div className="w-48">
            <Select
              value={order.employeeId || ""}
              onValueChange={(v) => onAssign(order.id, v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Tildel montør" />
              </SelectTrigger>
              <SelectContent>
                {employees.map((emp) => (
                  <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
