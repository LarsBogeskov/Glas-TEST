"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Props = {
  value: boolean;
  onChange: (weSupply: boolean) => void;
};

const options = [
  {
    weSupply: true,
    title: "Vi leverer ruden",
    description: "Vi bestiller og leverer den korrekte rude til opgaven. Ruden og montering inkluderes i ordren.",
  },
  {
    weSupply: false,
    title: "Kunden har ruden",
    description: "Kunden eller værkstedet har allerede ruden klar. Kun montering inkluderes i ordren.",
  },
];

export function StepGlassSupply({ value, onChange }: Props) {
  return (
    <div>
      <h2 className="mb-2 text-xl font-semibold">Rudelevering</h2>
      <p className="mb-6 text-muted-foreground">Skal vi levere ruden, eller har I den selv?</p>
      <div className="grid gap-4 md:grid-cols-2">
        {options.map((option) => (
          <Card
            key={option.weSupply.toString()}
            className={cn(
              "cursor-pointer transition-all hover:border-primary hover:shadow-md",
              value === option.weSupply && "border-primary ring-2 ring-primary/20"
            )}
            onClick={() => onChange(option.weSupply)}
          >
            <CardHeader>
              <CardTitle className="text-lg">{option.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>{option.description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
