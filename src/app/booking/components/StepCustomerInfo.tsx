"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

type Props = {
  isWaitingCustomer: boolean;
  isAtWorkshop: boolean;
  address: string;
  licensePlate: string;
  carInfo: string;
  notes: string;
  onIsWaitingCustomerChange: (v: boolean) => void;
  onIsAtWorkshopChange: (v: boolean) => void;
  onAddressChange: (v: string) => void;
  onLicensePlateChange: (v: string) => void;
  onCarInfoChange: (v: string) => void;
  onNotesChange: (v: string) => void;
};

export function StepCustomerInfo({
  isWaitingCustomer,
  isAtWorkshop,
  address,
  licensePlate,
  carInfo,
  notes,
  onIsWaitingCustomerChange,
  onIsAtWorkshopChange,
  onAddressChange,
  onLicensePlateChange,
  onCarInfoChange,
  onNotesChange,
}: Props) {
  return (
    <div>
      <h2 className="mb-2 text-xl font-semibold">Detaljer</h2>
      <p className="mb-6 text-muted-foreground">Fortæl os mere om opgaven</p>

      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label className="text-base">Ventekunde</Label>
              <p className="text-sm text-muted-foreground">Venter kunden på bilen?</p>
            </div>
            <Switch checked={isWaitingCustomer} onCheckedChange={onIsWaitingCustomerChange} />
          </div>
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label className="text-base">Bilen er på værkstedet</Label>
              <p className="text-sm text-muted-foreground">Er bilen klar på et værksted?</p>
            </div>
            <Switch checked={isAtWorkshop} onCheckedChange={onIsAtWorkshopChange} />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Adresse</Label>
          <Input
            value={address}
            onChange={(e) => onAddressChange(e.target.value)}
            placeholder="Værkstedets adresse"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Nummerplade</Label>
            <Input
              value={licensePlate}
              onChange={(e) => onLicensePlateChange(e.target.value.toUpperCase())}
              placeholder="AB 12 345"
            />
          </div>
          <div className="space-y-2">
            <Label>Bilinfo (mærke, model, årgang)</Label>
            <Input
              value={carInfo}
              onChange={(e) => onCarInfoChange(e.target.value)}
              placeholder="F.eks. VW Golf 2022"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Noter</Label>
          <Textarea
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder="Evt. særlige bemærkninger til opgaven..."
            rows={3}
          />
        </div>
      </div>
    </div>
  );
}
