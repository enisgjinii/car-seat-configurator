"use client"

import { useState } from "react"
import { BrandSidebar } from "./brand-sidebar"
import { SeatPreview } from "./seat-preview"
import { PartSelector } from "./part-selector"

export type SeatPart = "center" | "side" | "thread"
export type Step = "brand" | "model" | "year"

export interface ColorOption {
  id: string
  name: string
  color: string
}

export default function SeatConfigurator() {
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null)
  const [selectedModel, setSelectedModel] = useState<string | null>(null)
  const [selectedYear, setSelectedYear] = useState<string | null>(null)
  const [activeStep, setActiveStep] = useState<Step>("brand")
  const [activePart, setActivePart] = useState<SeatPart>("center")
  const [partColors, setPartColors] = useState({
    center: "#f5f5f5",
    side: "#e0e0e0",
    thread: "#cccccc",
  })

  const handleBrandSelect = (brand: string) => {
    setSelectedBrand(brand)
    setActiveStep("model")
  }

  const handlePartColorChange = (part: SeatPart, color: string) => {
    setPartColors((prev) => ({ ...prev, [part]: color }))
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Left Sidebar - Brand Selection */}
      <BrandSidebar
        selectedBrand={selectedBrand}
        onBrandSelect={handleBrandSelect}
        activeStep={activeStep}
        setActiveStep={setActiveStep}
      />

      {/* Main Content - Seat Preview */}
      <div className="flex-1 flex flex-col bg-muted/30">
        <SeatPreview partColors={partColors} activePart={activePart} />
      </div>

      {/* Right Sidebar - Part Selector */}
      <PartSelector
        activePart={activePart}
        setActivePart={setActivePart}
        partColors={partColors}
        onColorChange={handlePartColorChange}
      />
    </div>
  )
}
