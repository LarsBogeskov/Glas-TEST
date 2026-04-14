"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_LABELS } from "@/lib/constants";

type Order = {
  id: string;
  date: string;
  timeSlot: string;
  status: string;
  orderType: string;
  glassType: string;
  customer: { name: string; companyName: string | null };
  employee: { name: string } | null;
  area: { name: string } | null;
};

export default function LeaderDashboard() {
  const [todayOrders, setTodayOrders] = useState<Order[]>([]);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    fetch(`/api/orders?date=${today}`)
      .then((r) => r.json())
      .then(setTodayOrders)
      .catch(() => {});
  }, []);

  const statusCounts = todayOrders.reduce(
    (acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Leder Dashboard</h1>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Dagens opgaver</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{todayOrders.length}</p>
          </CardContent>
        </Card>
        {Object.entries(ORDER_STATUS_LABELS).map(([key, label]) => {
          const count = statusCounts[key] || 0;
          if (count === 0) return null;
          return (
            <Card key={key}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">{label}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{count}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <h2 className="mb-4 text-lg font-semibold">Dagens ordrer</h2>
      <div className="space-y-3">
        {todayOrders.map((order) => (
          <Card key={order.id}>
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium">
                  {order.customer.companyName || order.customer.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {order.area?.name} &middot; {order.employee?.name || "Ikke tildelt"}
                </p>
              </div>
              <Badge
                variant={
                  order.status === "COMPLETED"
                    ? "success"
                    : order.status === "IN_PROGRESS"
                      ? "default"
                      : "secondary"
                }
              >
                {ORDER_STATUS_LABELS[order.status as keyof typeof ORDER_STATUS_LABELS] || order.status}
              </Badge>
            </CardContent>
          </Card>
        ))}
        {todayOrders.length === 0 && (
          <p className="text-muted-foreground">Ingen ordrer i dag</p>
        )}
      </div>
    </div>
  );
}
