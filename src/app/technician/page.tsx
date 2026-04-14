"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_LABELS, GLASS_TYPE_LABELS, TIME_SLOTS } from "@/lib/constants";

type Order = {
  id: string;
  timeSlot: string;
  carReadyAt: string | null;
  carDoneBy: string | null;
  status: string;
  orderType: string;
  glassType: string | null;
  address: string | null;
  licensePlate: string | null;
  carInfo: string | null;
  isWaitingCustomer: boolean;
  customer: { name: string; companyName: string | null; phone: string | null };
  orderLines: { product: { name: string } }[];
};

export default function TechnicianPage() {
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<Order[]>([]);
  const isTomorrow = searchParams.get("view") === "tomorrow";

  useEffect(() => {
    const targetDate = new Date();
    if (isTomorrow) targetDate.setDate(targetDate.getDate() + 1);
    const dateStr = targetDate.toISOString().split("T")[0];

    fetch(`/api/technician/orders?date=${dateStr}`)
      .then((r) => r.json())
      .then(setOrders)
      .catch(() => {});
  }, [isTomorrow]);

  const dateLabel = isTomorrow
    ? "I morgen"
    : "I dag";

  const targetDate = new Date();
  if (isTomorrow) targetDate.setDate(targetDate.getDate() + 1);

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">{dateLabel}</h1>
        <p className="text-sm text-muted-foreground">
          {targetDate.toLocaleDateString("da-DK", { weekday: "long", day: "numeric", month: "short" })}
        </p>
      </div>

      <p className="mb-4 text-sm text-muted-foreground">{orders.length} opgaver</p>

      <div className="space-y-3">
        {orders.map((order, index) => (
          <Link key={order.id} href={`/technician/order/${order.id}`}>
            <Card className="transition-shadow hover:shadow-md">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                        {index + 1}
                      </span>
                      <p className="font-medium">
                        {order.customer.companyName || order.customer.name}
                      </p>
                    </div>
                    <div className="ml-8 mt-1">
                      <p className="text-sm text-muted-foreground">
                        {order.glassType
                          ? GLASS_TYPE_LABELS[order.glassType as keyof typeof GLASS_TYPE_LABELS]
                          : "Reparation"}{" "}
                        &middot; {TIME_SLOTS[order.timeSlot as keyof typeof TIME_SLOTS]?.label || order.timeSlot}
                      </p>
                      {order.address && (
                        <p className="text-sm text-muted-foreground">{order.address}</p>
                      )}
                      {order.licensePlate && (
                        <p className="text-xs text-muted-foreground">
                          {order.licensePlate} {order.carInfo && `- ${order.carInfo}`}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge
                      variant={
                        order.status === "COMPLETED"
                          ? "success"
                          : order.status === "IN_PROGRESS"
                            ? "default"
                            : "secondary"
                      }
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
          </Link>
        ))}
      </div>

      {orders.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-lg text-muted-foreground">Ingen opgaver {dateLabel.toLowerCase()}</p>
        </div>
      )}
    </div>
  );
}
