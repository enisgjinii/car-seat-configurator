"use client"

import { cn } from "@/lib/utils"
import type { Step } from "./seat-configurator"

interface NavigationTabsProps {
  activeStep: Step
  setActiveStep: (step: Step) => void
}

const steps: { id: Step; label: string }[] = [
  { id: "brand", label: "Marka Seç" },
  { id: "model", label: "Model Seç" },
  { id: "year", label: "Yıl Seç" },
]

export function NavigationTabs({ activeStep, setActiveStep }: NavigationTabsProps) {
  return (
    <div className="flex border-b border-border">
      {steps.map((step) => (
        <button
          key={step.id}
          onClick={() => setActiveStep(step.id)}
          className={cn(
            "flex-1 py-3 px-2 text-sm font-medium transition-colors relative",
            activeStep === step.id
              ? "text-foreground bg-muted"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
          )}
        >
          {step.label}
          {activeStep === step.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
        </button>
      ))}
    </div>
  )
}
