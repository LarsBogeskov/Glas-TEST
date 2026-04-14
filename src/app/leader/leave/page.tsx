"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { LEAVE_TYPE_LABELS } from "@/lib/constants";

type Employee = { id: string; name: string };
type Leave = {
  id: string;
  date: string;
  type: string;
  note: string | null;
  employee: { name: string };
};

export default function LeavePage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({
    employeeId: "",
    date: "",
    type: "VACATION",
    note: "",
  });

  const fetchData = () => {
    Promise.all([
      fetch("/api/admin/employees").then((r) => r.json()),
      fetch("/api/employees/leave").then((r) => r.json()),
    ]).then(([empData, leaveData]) => {
      setEmployees(empData);
      setLeaves(leaveData);
    });
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/employees/${form.employeeId}/leave`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: form.date,
        type: form.type,
        note: form.note || null,
      }),
    });
    setShowDialog(false);
    setForm({ employeeId: "", date: "", type: "VACATION", note: "" });
    fetchData();
  };

  const deleteLeave = async (id: string) => {
    await fetch(`/api/employees/leave/${id}`, { method: "DELETE" });
    fetchData();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Fravær</h1>
        <Button onClick={() => setShowDialog(true)}>Registrer fravær</Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Medarbejder</TableHead>
            <TableHead>Dato</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Note</TableHead>
            <TableHead>Handlinger</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leaves.map((leave) => (
            <TableRow key={leave.id}>
              <TableCell className="font-medium">{leave.employee.name}</TableCell>
              <TableCell>{new Date(leave.date).toLocaleDateString("da-DK")}</TableCell>
              <TableCell>
                <Badge variant="secondary">
                  {LEAVE_TYPE_LABELS[leave.type as keyof typeof LEAVE_TYPE_LABELS]}
                </Badge>
              </TableCell>
              <TableCell>{leave.note || "-"}</TableCell>
              <TableCell>
                <Button variant="destructive" size="sm" onClick={() => deleteLeave(leave.id)}>
                  Slet
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrer fravær</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Medarbejder</Label>
              <Select value={form.employeeId} onValueChange={(v) => setForm({ ...form, employeeId: v })}>
                <SelectTrigger><SelectValue placeholder="Vælg medarbejder" /></SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Dato</Label>
              <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(LEAVE_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Note</Label>
              <Textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={!form.employeeId || !form.date}>
                Gem
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
