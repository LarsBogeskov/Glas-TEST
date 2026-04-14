"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (value: "REPLACEMENT" | "CHIP_REPAIR") => void;
};

const services = [
  {
    id: "REPLACEMENT" as const,
    title: "Rudeskift",
    description: "Udskiftning af forrude, bagrude eller siderude",
    icon: (
      <svg className="h-12 w-12" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="8" y="6" width="32" height="36" rx="2" />
        <line x1="8" y1="18" x2="40" y2="18" />
        <line x1="20" y1="6" x2="20" y2="18" />
      </svg>
    ),
  },
  {
    id: "CHIP_REPAIR" as const,
    title: "Stenslagsreparation",
    description: "Reparation af stenslag i forruden",
    icon: (
      <svg className="h-12 w-12" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="8" y="6" width="32" height="36" rx="2" />
        <circle cx="24" cy="24" r="4" />
        <line x1="24" y1="20" x2="24" y2="14" />
        <line x1="24" y1="28" x2="24" y2="34" />
        <line x1="20" y1="24" x2="14" y2="24" />
        <line x1="28" y1="24" x2="34" y2="24" />
      </svg>
    ),
  },
];

export function StepServiceType({ value, onChange }: Props) {
  return (
    <div>
      <h2 className="mb-2 text-xl font-semibold">Vælg servicetype</h2>
      <p className="mb-6 text-muted-foreground">Hvad skal vi hjælpe med?</p>
      <div className="grid gap-4 md:grid-cols-2">
        {services.map((service) => (
          <Card
            key={service.id}
            className={cn(
              "cursor-pointer transition-all hover:border-primary hover:shadow-md",
              value === service.id && "border-primary ring-2 ring-primary/20"
            )}
            onClick={() => onChange(service.id)}
          >
            <CardHeader className="items-center pb-2">
              <div className={cn("text-muted-foreground", value === service.id && "text-primary")}>
                {service.icon}
              </div>
              <CardTitle className="text-lg">{service.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">{service.description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
