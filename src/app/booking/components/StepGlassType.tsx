"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (value: "WINDSHIELD" | "REAR_WINDOW" | "SIDE_WINDOW") => void;
};

const glassTypes = [
  {
    id: "WINDSHIELD" as const,
    title: "Forrude",
    description: "Frontrude / vindskærm",
    icon: (
      <svg className="h-16 w-24" viewBox="0 0 96 64" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M10 54 L20 10 L76 10 L86 54 Z" />
        <text x="48" y="38" textAnchor="middle" fontSize="10" fill="currentColor" stroke="none">FRONT</text>
      </svg>
    ),
  },
  {
    id: "REAR_WINDOW" as const,
    title: "Bagrude",
    description: "Bagrude / baglys",
    icon: (
      <svg className="h-16 w-24" viewBox="0 0 96 64" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 54 L24 14 L72 14 L80 54 Z" />
        <text x="48" y="40" textAnchor="middle" fontSize="10" fill="currentColor" stroke="none">BAG</text>
      </svg>
    ),
  },
  {
    id: "SIDE_WINDOW" as const,
    title: "Siderude",
    description: "Siderude (højre eller venstre)",
    icon: (
      <svg className="h-16 w-24" viewBox="0 0 96 64" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 54 L20 14 L70 14 L76 54 Z" />
        <text x="46" y="40" textAnchor="middle" fontSize="10" fill="currentColor" stroke="none">SIDE</text>
      </svg>
    ),
  },
];

export function StepGlassType({ value, onChange }: Props) {
  return (
    <div>
      <h2 className="mb-2 text-xl font-semibold">Vælg rudetype</h2>
      <p className="mb-6 text-muted-foreground">Hvilken rude drejer det sig om?</p>
      <div className="grid gap-4 md:grid-cols-3">
        {glassTypes.map((glass) => (
          <Card
            key={glass.id}
            className={cn(
              "cursor-pointer transition-all hover:border-primary hover:shadow-md",
              value === glass.id && "border-primary ring-2 ring-primary/20"
            )}
            onClick={() => onChange(glass.id)}
          >
            <CardHeader className="items-center pb-2">
              <div className={cn("text-muted-foreground", value === glass.id && "text-primary")}>
                {glass.icon}
              </div>
              <CardTitle className="text-base">{glass.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">{glass.description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
