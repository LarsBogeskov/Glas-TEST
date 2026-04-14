"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_LABELS, GLASS_TYPE_LABELS, TIME_SLOTS } from "@/lib/constants";

type Order = {
  id: string;
  timeSlot: string;
  status: string;
  glassType: string | null;
  address: string | null;
  isWaitingCustomer: boolean;
  customer: { name: string; companyName: string | null };
  employee: { name: string } | null;
  glassOrder: { status: string } | null;
};

export default function TodayMobilePage() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    fetch(`/api/orders?date=${today}`)
      .then((r) => r.json())
      .then(setOrders)
      .catch(() => {});
  }, []);

  const grouped = orders.reduce(
    (acc, order) => {
      const emp = order.employee?.name || "Ikke tildelt";
      if (!acc[emp]) acc[emp] = [];
      acc[emp].push(order);
      return acc;
    },
    {} as Record<string, Order[]>
  );

  return (
    <div className="mx-auto max-w-lg pb-20">
      <h1 className="mb-4 text-xl font-bold">I dag</h1>
      <p className="mb-4 text-sm text-muted-foreground">
        {new Date().toLocaleDateString("da-DK", { weekday: "long", day: "numeric", month: "long" })}
      </p>

      {Object.entries(grouped).map(([empName, empOrders]) => (
        <div key={empName} className="mb-6">
          <h2 className="mb-2 text-base font-semibold">{empName} ({empOrders.length})</h2>
          <div className="space-y-2">
            {empOrders.map((order) => (
              <Card key={order.id}>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">
                        {order.customer.companyName || order.customer.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.glassType
                          ? GLASS_TYPE_LABELS[order.glassType as keyof typeof GLASS_TYPE_LABELS]
                          : ""}{" "}
                        &middot; {TIME_SLOTS[order.timeSlot as keyof typeof TIME_SLOTS]?.label || order.timeSlot}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge
                        variant={order.status === "COMPLETED" ? "success" : "secondary"}
                        className="text-xs"
                      >
                        {ORDER_STATUS_LABELS[order.status as keyof typeof ORDER_STATUS_LABELS]}
                      </Badge>
                      {order.isWaitingCustomer && (
                        <Badge variant="warning" className="text-xs">Venter</Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}

      {orders.length === 0 && (
        <p className="text-center text-muted-foreground">Ingen ordrer i dag</p>
      )}
    </div>
  );
}
