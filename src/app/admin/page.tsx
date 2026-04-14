"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type DashboardStats = {
  totalUsers: number;
  totalEmployees: number;
  totalAreas: number;
  totalProducts: number;
  pendingOrders: number;
  todayOrders: number;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((res) => res.json())
      .then(setStats)
      .catch(() => {});
  }, []);

  const cards = [
    { title: "Brugere", value: stats?.totalUsers ?? "-" },
    { title: "Medarbejdere", value: stats?.totalEmployees ?? "-" },
    { title: "Områder", value: stats?.totalAreas ?? "-" },
    { title: "Produkter", value: stats?.totalProducts ?? "-" },
    { title: "Ventende ordrer", value: stats?.pendingOrders ?? "-" },
    { title: "Dagens ordrer", value: stats?.todayOrders ?? "-" },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Admin Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
