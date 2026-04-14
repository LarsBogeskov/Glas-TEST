"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Navbar } from "@/components/layout/Navbar";
import { BookingProgress } from "./components/BookingProgress";
import { StepServiceType } from "./components/StepServiceType";
import { StepGlassType } from "./components/StepGlassType";
import { StepGlassSupply } from "./components/StepGlassSupply";
import { StepTimeSlot } from "./components/StepTimeSlot";
import { StepCustomerInfo } from "./components/StepCustomerInfo";
import { StepConfirmation } from "./components/StepConfirmation";
import type { BookingFormData } from "@/types";

const initialFormData: BookingFormData = {
  orderType: "REPLACEMENT",
  glassType: "WINDSHIELD",
  weSupplyGlass: false,
  date: "",
  timeSlot: "",
  carReadyAt: "",
  carDoneBy: "",
  isWaitingCustomer: false,
  isAtWorkshop: true,
  address: "",
  licensePlate: "",
  carInfo: "",
  notes: "",
};

export default function BookingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<BookingFormData>(initialFormData);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const update = (partial: Partial<BookingFormData>) => {
    setFormData((prev) => ({ ...prev, ...partial }));
  };

  // Step 2 (glass supply) is skipped for chip repair
  const getSteps = () => {
    if (formData.orderType === "CHIP_REPAIR") {
      return [0, 1, 3, 4, 5]; // skip supply step
    }
    return [0, 1, 2, 3, 4, 5];
  };

  const steps = getSteps();
  const currentLogicalStep = steps[step] ?? 0;

  const canNext = () => {
    switch (currentLogicalStep) {
      case 0: return !!formData.orderType;
      case 1: return !!formData.glassType;
      case 2: return true; // supply choice always valid
      case 3: return !!formData.date && !!formData.timeSlot;
      case 4: return true; // details are optional
      case 5: return true; // confirmation
      default: return false;
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setSubmitted(true);
      } else {
        alert("Der opstod en fejl. Prøv igen.");
      }
    } catch {
      alert("Der opstod en fejl. Prøv igen.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <div className="flex flex-1 items-center justify-center p-6">
          <Card className="w-full max-w-md text-center">
            <CardContent className="pt-6">
              <div className="mb-4 text-5xl">&#10003;</div>
              <h2 className="mb-2 text-xl font-semibold">Booking bekræftet!</h2>
              <p className="mb-6 text-muted-foreground">
                Din booking er modtaget. Vi bekræfter snarest muligt.
              </p>
              <Button onClick={() => { setSubmitted(false); setStep(0); setFormData(initialFormData); }}>
                Opret ny booking
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="mx-auto w-full max-w-4xl flex-1 p-6">
        <BookingProgress currentStep={step} />

        <Card>
          <CardContent className="pt-6">
            {currentLogicalStep === 0 && (
              <StepServiceType
                value={formData.orderType}
                onChange={(v) => update({ orderType: v })}
              />
            )}
            {currentLogicalStep === 1 && (
              <StepGlassType
                value={formData.glassType}
                onChange={(v) => update({ glassType: v })}
              />
            )}
            {currentLogicalStep === 2 && (
              <StepGlassSupply
                value={formData.weSupplyGlass}
                onChange={(v) => update({ weSupplyGlass: v })}
              />
            )}
            {currentLogicalStep === 3 && (
              <StepTimeSlot
                date={formData.date}
                timeSlot={formData.timeSlot}
                carReadyAt={formData.carReadyAt}
                carDoneBy={formData.carDoneBy}
                onDateChange={(v) => update({ date: v })}
                onTimeSlotChange={(v) => update({ timeSlot: v })}
                onCarReadyAtChange={(v) => update({ carReadyAt: v })}
                onCarDoneByChange={(v) => update({ carDoneBy: v })}
              />
            )}
            {currentLogicalStep === 4 && (
              <StepCustomerInfo
                isWaitingCustomer={formData.isWaitingCustomer}
                isAtWorkshop={formData.isAtWorkshop}
                address={formData.address}
                licensePlate={formData.licensePlate}
                carInfo={formData.carInfo}
                notes={formData.notes}
                onIsWaitingCustomerChange={(v) => update({ isWaitingCustomer: v })}
                onIsAtWorkshopChange={(v) => update({ isAtWorkshop: v })}
                onAddressChange={(v) => update({ address: v })}
                onLicensePlateChange={(v) => update({ licensePlate: v })}
                onCarInfoChange={(v) => update({ carInfo: v })}
                onNotesChange={(v) => update({ notes: v })}
              />
            )}
            {currentLogicalStep === 5 && <StepConfirmation data={formData} />}
          </CardContent>
        </Card>

        <div className="mt-6 flex justify-between">
          <Button variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
            Tilbage
          </Button>
          {step < steps.length - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)} disabled={!canNext()}>
              Næste
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? "Sender..." : "Bekræft booking"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
