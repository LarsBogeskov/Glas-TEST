"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type EmployeeStat = {
  employeeId: string;
  employeeName: string;
  totalOrders: number;
  completedOrders: number;
  totalRevenue: number;
  totalDistanceKm: number;
  totalDriveTimeMinutes: number;
};

export default function StatsPage() {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [stats, setStats] = useState<EmployeeStat[]>([]);

  useEffect(() => {
    fetch(`/api/leader/stats?date=${date}`)
      .then((r) => r.json())
      .then(setStats)
      .catch(() => setStats([]));
  }, [date]);

  const totals = stats.reduce(
    (acc, s) => ({
      orders: acc.orders + s.totalOrders,
      completed: acc.completed + s.completedOrders,
      revenue: acc.revenue + s.totalRevenue,
      distance: acc.distance + s.totalDistanceKm,
      driveTime: acc.driveTime + s.totalDriveTimeMinutes,
    }),
    { orders: 0, completed: 0, revenue: 0, distance: 0, driveTime: 0 }
  );

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Statistik</h1>
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-44" />
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Samlet omsætning</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totals.revenue.toFixed(0)} kr</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Ordrer færdige</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totals.completed} / {totals.orders}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Samlet kørsel</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totals.distance.toFixed(1)} km</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Samlet transporttid</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{Math.round(totals.driveTime)} min</p>
          </CardContent>
        </Card>
      </div>

      <h2 className="mb-4 text-lg font-semibold">Per medarbejder</h2>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Medarbejder</TableHead>
            <TableHead>Ordrer</TableHead>
            <TableHead>Færdige</TableHead>
            <TableHead>Omsætning</TableHead>
            <TableHead>Kørsel (km)</TableHead>
            <TableHead>Transporttid</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {stats.map((stat) => (
            <TableRow key={stat.employeeId}>
              <TableCell className="font-medium">{stat.employeeName}</TableCell>
              <TableCell>{stat.totalOrders}</TableCell>
              <TableCell>{stat.completedOrders}</TableCell>
              <TableCell>{stat.totalRevenue.toFixed(0)} kr</TableCell>
              <TableCell>{stat.totalDistanceKm.toFixed(1)} km</TableCell>
              <TableCell>{Math.round(stat.totalDriveTimeMinutes)} min</TableCell>
            </TableRow>
          ))}
          {stats.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                Ingen data for denne dato
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
