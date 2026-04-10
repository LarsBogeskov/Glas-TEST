"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DAY_LABELS } from "@/lib/constants";

type Employee = { id: string; name: string };
type Schedule = { id: string; dayOfWeek: number; employee: Employee };
type Area = { id: string; name: string };

export default function AreaSchedulePage() {
  const params = useParams();
  const areaId = params.id as string;
  const [area, setArea] = useState<Area | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedDay, setSelectedDay] = useState("1");
  const [selectedEmployee, setSelectedEmployee] = useState("");

  const fetchData = async () => {
    const [areaRes, schedRes, empRes] = await Promise.all([
      fetch(`/api/admin/areas/${areaId}`),
      fetch(`/api/admin/areas/${areaId}/schedule`),
      fetch("/api/admin/employees"),
    ]);
    setArea(await areaRes.json());
    setSchedules(await schedRes.json());
    setEmployees(await empRes.json());
  };

  useEffect(() => { fetchData(); }, [areaId]);

  const addSchedule = async () => {
    if (!selectedEmployee) return;
    await fetch(`/api/admin/areas/${areaId}/schedule`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dayOfWeek: parseInt(selectedDay), employeeId: selectedEmployee }),
    });
    setSelectedEmployee("");
    fetchData();
  };

  const removeSchedule = async (scheduleId: string) => {
    await fetch(`/api/admin/areas/${areaId}/schedule/${scheduleId}`, { method: "DELETE" });
    fetchData();
  };

  const weekDays = [1, 2, 3, 4, 5, 6, 0]; // Mon-Sun

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold">Vagtplan: {area?.name || "..."}</h1>
      <p className="mb-6 text-muted-foreground">Definer hvilke montører der arbejder i dette område på hvilke dage</p>

      <div className="mb-6 flex items-end gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Dag</label>
          <Select value={selectedDay} onValueChange={setSelectedDay}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              {weekDays.map((d) => (
                <SelectItem key={d} value={d.toString()}>{DAY_LABELS[d]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Montør</label>
          <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
            <SelectTrigger className="w-48"><SelectValue placeholder="Vælg montør" /></SelectTrigger>
            <SelectContent>
              {employees.map((emp) => (
                <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={addSchedule} disabled={!selectedEmployee}>Tilføj</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {weekDays.map((day) => {
          const daySchedules = schedules.filter((s) => s.dayOfWeek === day);
          return (
            <Card key={day}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{DAY_LABELS[day]}</CardTitle>
              </CardHeader>
              <CardContent>
                {daySchedules.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Ingen montører</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {daySchedules.map((s) => (
                      <Badge key={s.id} variant="secondary" className="cursor-pointer" onClick={() => removeSchedule(s.id)}>
                        {s.employee.name} &times;
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
