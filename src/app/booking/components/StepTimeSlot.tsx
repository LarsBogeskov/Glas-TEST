"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { TIME_SLOTS } from "@/lib/constants";

type Props = {
  date: string;
  timeSlot: string;
  carReadyAt: string;
  carDoneBy: string;
  onDateChange: (date: string) => void;
  onTimeSlotChange: (slot: string) => void;
  onCarReadyAtChange: (time: string) => void;
  onCarDoneByChange: (time: string) => void;
};

export function StepTimeSlot({
  date,
  timeSlot,
  carReadyAt,
  carDoneBy,
  onDateChange,
  onTimeSlotChange,
  onCarReadyAtChange,
  onCarDoneByChange,
}: Props) {
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);

  useEffect(() => {
    if (!date) return;
    fetch(`/api/booking/availability?date=${date}`)
      .then((r) => r.json())
      .then((data) => setAvailableSlots(data.availableSlots || Object.keys(TIME_SLOTS)))
      .catch(() => setAvailableSlots(Object.keys(TIME_SLOTS)));
  }, [date]);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  return (
    <div>
      <h2 className="mb-2 text-xl font-semibold">Vælg tidspunkt</h2>
      <p className="mb-6 text-muted-foreground">Hvornår skal opgaven udføres?</p>

      <div className="mb-6 space-y-2">
        <Label>Dato</Label>
        <Input
          type="date"
          value={date}
          min={minDate}
          onChange={(e) => onDateChange(e.target.value)}
          className="w-48"
        />
      </div>

      {date && (
        <>
          <div className="mb-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {(Object.entries(TIME_SLOTS) as [string, { label: string }][])
              .filter(([key]) => key !== "CUSTOM")
              .map(([key, slot]) => {
                const available = availableSlots.includes(key);
                return (
                  <Card
                    key={key}
                    className={cn(
                      "cursor-pointer transition-all",
                      available
                        ? "hover:border-primary hover:shadow-md"
                        : "cursor-not-allowed opacity-50",
                      timeSlot === key && "border-primary ring-2 ring-primary/20"
                    )}
                    onClick={() => available && onTimeSlotChange(key)}
                  >
                    <CardHeader className="p-4">
                      <CardTitle className="text-sm">{slot.label}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <p className="text-xs text-muted-foreground">
                        {available ? "Ledig" : "Optaget"}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
          </div>

          <div className="mt-4 rounded-lg border p-4">
            <div
              className={cn(
                "mb-3 cursor-pointer font-medium",
                timeSlot === "CUSTOM" && "text-primary"
              )}
              onClick={() => onTimeSlotChange("CUSTOM")}
            >
              <input
                type="radio"
                checked={timeSlot === "CUSTOM"}
                onChange={() => onTimeSlotChange("CUSTOM")}
                className="mr-2"
              />
              Angiv tidspunkt selv
            </div>
            {timeSlot === "CUSTOM" && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Bilen er klar fra</Label>
                  <Input
                    type="time"
                    value={carReadyAt}
                    onChange={(e) => onCarReadyAtChange(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Skal være færdig senest</Label>
                  <Input
                    type="time"
                    value={carDoneBy}
                    onChange={(e) => onCarDoneByChange(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
