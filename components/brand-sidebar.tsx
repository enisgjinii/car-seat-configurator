"use client"

import { cn } from "@/lib/utils"
import type { Step } from "./seat-configurator"
import { NavigationTabs } from "./navigation-tabs"

interface BrandSidebarProps {
  selectedBrand: string | null
  onBrandSelect: (brand: string) => void
  activeStep: Step
  setActiveStep: (step: Step) => void
}

const carBrands = [
  { id: "alfa-romeo", name: "Alfa Romeo", logo: "/alfa-romeo-car-logo.jpg" },
  { id: "audi", name: "Audi", logo: "/audi-car-logo-rings.jpg" },
  { id: "bmw", name: "BMW", logo: "/bmw-car-logo-blue-white.jpg" },
  { id: "buick", name: "Buick", logo: "/buick-car-logo.jpg" },
  { id: "chery", name: "Chery", logo: "/chery-car-logo.jpg" },
  { id: "chevrolet", name: "Chevrolet", logo: "/chevrolet-car-logo-bowtie.jpg" },
  { id: "citroen", name: "Citroën", logo: "/citroen-car-logo.jpg" },
  { id: "cupra", name: "Cupra", logo: "/cupra-car-logo.jpg" },
  { id: "dacia", name: "Dacia", logo: "/dacia-car-logo.jpg" },
  { id: "daewoo", name: "Daewoo", logo: "/daewoo-car-logo.jpg" },
  { id: "daf", name: "DAF", logo: "/daf-trucks-logo.jpg" },
  { id: "daihatsu", name: "Daihatsu", logo: "/daihatsu-car-logo.jpg" },
  { id: "dfm", name: "DFM", logo: "/dfm-dongfeng-car-logo.jpg" },
  { id: "dodge", name: "Dodge", logo: "/dodge-car-logo-red.jpg" },
  { id: "ds", name: "DS", logo: "/ds-automobiles-car-logo.jpg" },
  { id: "fiat", name: "Fiat", logo: "/placeholder.svg?height=40&width=40" },
  { id: "ford", name: "Ford", logo: "/placeholder.svg?height=40&width=40" },
  { id: "gaz", name: "GAZ", logo: "/placeholder.svg?height=40&width=40" },
  { id: "geely", name: "Geely", logo: "/placeholder.svg?height=40&width=40" },
  { id: "honda", name: "Honda", logo: "/placeholder.svg?height=40&width=40" },
  { id: "hyundai", name: "Hyundai", logo: "/placeholder.svg?height=40&width=40" },
  { id: "isuzu", name: "Isuzu", logo: "/placeholder.svg?height=40&width=40" },
  { id: "iveco", name: "Iveco", logo: "/placeholder.svg?height=40&width=40" },
  { id: "jeep", name: "Jeep", logo: "/placeholder.svg?height=40&width=40" },
  { id: "kia", name: "Kia", logo: "/placeholder.svg?height=40&width=40" },
  { id: "lada", name: "Lada", logo: "/placeholder.svg?height=40&width=40" },
  { id: "land-rover", name: "Land Rover", logo: "/placeholder.svg?height=40&width=40" },
  { id: "man", name: "MAN", logo: "/placeholder.svg?height=40&width=40" },
  { id: "maxus", name: "Maxus", logo: "/placeholder.svg?height=40&width=40" },
  { id: "mazda", name: "Mazda", logo: "/placeholder.svg?height=40&width=40" },
]

export function BrandSidebar({ selectedBrand, onBrandSelect, activeStep, setActiveStep }: BrandSidebarProps) {
  return (
    <div className="w-72 bg-card border-r border-border flex flex-col h-full">
      {/* Logo */}
      <div className="p-4 border-b border-border">
        <h1 className="text-2xl font-bold">
          <span className="text-primary">oto</span>
          <span className="text-foreground">mi</span>
          <span className="text-primary">D</span>
        </h1>
      </div>

      {/* Navigation Tabs */}
      <NavigationTabs activeStep={activeStep} setActiveStep={setActiveStep} />

      {/* Instruction Text */}
      <div className="px-4 py-2">
        <p className="text-sm text-primary font-medium">Lütfen Aracınızın Markasını Seçiniz</p>
      </div>

      {/* Brand Grid */}
      <div className="flex-1 overflow-y-auto p-2">
        <div className="grid grid-cols-3 gap-2">
          {carBrands.map((brand) => (
            <button
              key={brand.id}
              onClick={() => onBrandSelect(brand.id)}
              className={cn(
                "flex flex-col items-center justify-center p-3 rounded-lg border transition-all hover:border-primary hover:bg-primary/5",
                selectedBrand === brand.id ? "border-primary bg-primary/10" : "border-border bg-card",
              )}
            >
              <img src={brand.logo || "/placeholder.svg"} alt={brand.name} className="w-10 h-10 object-contain mb-1" />
              <span className="text-xs font-medium text-foreground truncate w-full text-center">{brand.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
