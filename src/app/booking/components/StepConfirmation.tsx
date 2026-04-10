"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ORDER_TYPE_LABELS, GLASS_TYPE_LABELS, TIME_SLOTS } from "@/lib/constants";
import type { BookingFormData } from "@/types";

type Props = {
  data: BookingFormData;
};

export function StepConfirmation({ data }: Props) {
  const timeLabel =
    data.timeSlot === "CUSTOM"
      ? `${data.carReadyAt} - ${data.carDoneBy}`
      : TIME_SLOTS[data.timeSlot as keyof typeof TIME_SLOTS]?.label || data.timeSlot;

  return (
    <div>
      <h2 className="mb-2 text-xl font-semibold">Bekræft booking</h2>
      <p className="mb-6 text-muted-foreground">Gennemgå oplysningerne og bekræft din booking</p>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Opsummering</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Servicetype</p>
              <p className="font-medium">
                {ORDER_TYPE_LABELS[data.orderType as keyof typeof ORDER_TYPE_LABELS]}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Rudetype</p>
              <p className="font-medium">
                {GLASS_TYPE_LABELS[data.glassType as keyof typeof GLASS_TYPE_LABELS]}
              </p>
            </div>
            {data.orderType === "REPLACEMENT" && (
              <div>
                <p className="text-sm text-muted-foreground">Rudelevering</p>
                <p className="font-medium">
                  {data.weSupplyGlass ? "Vi leverer ruden" : "Kunden har ruden"}
                </p>
              </div>
            )}
            <div>
              <p className="text-sm text-muted-foreground">Dato</p>
              <p className="font-medium">
                {new Date(data.date).toLocaleDateString("da-DK", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tidspunkt</p>
              <p className="font-medium">{timeLabel}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <div className="flex gap-2">
                {data.isWaitingCustomer && <Badge variant="warning">Ventekunde</Badge>}
                {data.isAtWorkshop && <Badge variant="secondary">På værkstedet</Badge>}
              </div>
            </div>
          </div>

          <hr />

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Adresse</p>
              <p className="font-medium">{data.address || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Nummerplade</p>
              <p className="font-medium">{data.licensePlate || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Bilinfo</p>
              <p className="font-medium">{data.carInfo || "-"}</p>
            </div>
          </div>

          {data.notes && (
            <>
              <hr />
              <div>
                <p className="text-sm text-muted-foreground">Noter</p>
                <p className="font-medium">{data.notes}</p>
              </div>
            </>
          )}

          {data.orderType === "REPLACEMENT" && data.weSupplyGlass && (
            <>
              <hr />
              <div className="rounded-lg bg-blue-50 p-3">
                <p className="text-sm font-medium text-blue-800">
                  Ruden vil blive bestilt og leveret af os. Du kan følge status under &quot;Rudebestilling&quot;.
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
