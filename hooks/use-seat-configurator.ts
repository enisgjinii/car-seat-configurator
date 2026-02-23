"use client"

import { useMediaQuery, useTheme } from "@mui/material"
import { useRef, useState } from "react"

import type { SeatCanvasRef } from "../components/seat-canvas"

export type SeatPart = "center" | "side" | "thread" | "head"
export type Step = "brand" | "model" | "year" | "config"
export type SeatSelection = "driver_only" | "driver_passenger" | "full_5" | "full_7"
export type IndividualSeat = "all" | "driver" | "passenger" | "rear"

export interface PartColors {
  center: string
  side: string
  thread: string
  head: string
}

export interface HeadrestDecalSettings {
  offsetX: number
  offsetY: number
  scale: number
}

export function useSeatConfigurator() {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"))
  const isTablet = useMediaQuery(theme.breakpoints.down("md"))

  // Selection State
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null)
  const [selectedModel, setSelectedModel] = useState<string | null>(null)
  const [selectedYear, setSelectedYear] = useState<string | null>(null)
  const [selectedConfig, setSelectedConfig] = useState<string | null>(null)
  const [activeStep, setActiveStep] = useState<Step>("brand")

  // Customization State
  const [activePart, setActivePart] = useState<SeatPart>("center")
  const [seatSelection, setSeatSelection] = useState<SeatSelection>("full_5")
  const [individualSeat, setIndividualSeat] = useState<IndividualSeat>("all")
  const [designTab, setDesignTab] = useState("all")
  const [partColors, setPartColors] = useState({
    center: "#f5f5f5",
    side: "#e0e0e0",
    thread: "#cccccc",
    head: "#f5f5f5",
  })
  const [headrestDecalSettings, setHeadrestDecalSettings] = useState<HeadrestDecalSettings>({
    offsetX: 0,
    offsetY: 0,
    scale: 1,
  })

  // Pricing State
  const [basePrice, setBasePrice] = useState(0)
  const [materialPrice, setMaterialPrice] = useState(0)
  const [isMember] = useState(false)

  // UI State
  const [showBrandSidebar, setShowBrandSidebar] = useState(true)
  const [showPartSelector, setShowPartSelector] = useState(false)

  // Ref for SeatCanvas
  const seatCanvasRef = useRef<SeatCanvasRef>(null)

  // Handlers
  const handleBrandSelect = (brand: string) => {
    setSelectedBrand(brand)
    setSelectedModel(null)
    setSelectedYear(null)
    setSelectedConfig(null)
    setActiveStep("model")
  }

  const handleModelSelect = (model: string) => {
    setSelectedModel(model)
    setSelectedConfig(null)
    setActiveStep("year")
  }

  const handleYearSelect = (year: string) => {
    setSelectedYear(year)
    setActiveStep("config")
  }

  const handleConfigSelect = (config: string, price: number) => {
    setSelectedConfig(config)
    setSeatSelection(config as SeatSelection)
    setBasePrice(price)
    setShowBrandSidebar(false)
    setShowPartSelector(true) // Auto-open right sidebar
  }

  const handlePartColorChange = (part: SeatPart, color: string) => {
    setPartColors((prev) => ({ ...prev, [part]: color }))
  }

  const handlePriceUpdate = (additionalPrice: number) => {
    setMaterialPrice((prev) => prev + additionalPrice)
  }

  const handleCaptureScreenshots = async () => {
    if (seatCanvasRef.current) {
      try {
        const screenshots = await seatCanvasRef.current.captureScreenshots()
        return screenshots
      } catch (error) {
        console.error("Error capturing screenshots:", error)
        return []
      }
    }
    return []
  }

  // Effect-like computed values
  const totalPrice = basePrice + materialPrice
  const isSelectionComplete = !!(selectedBrand && selectedModel && selectedYear && selectedConfig)
  const sidebarWidth = isTablet ? 280 : 320
  const partSelectorWidth = isTablet ? 260 : 300

  return {
    // State
    selectedBrand,
    selectedModel,
    selectedYear,
    selectedConfig,
    activeStep,
    activePart,
    seatSelection,
    individualSeat,
    designTab,
    partColors,
    headrestDecalSettings,
    basePrice,
    materialPrice,
    totalPrice,
    isMember,
    showBrandSidebar,
    showPartSelector,
    isSelectionComplete,
    isMobile,
    isTablet,
    sidebarWidth,
    partSelectorWidth,

    // Setters
    setActiveStep,
    setActivePart,
    setSeatSelection,
    setIndividualSeat,
    setDesignTab,
    setShowBrandSidebar,
    setShowPartSelector,
    setPartColors,
    setHeadrestDecalSettings,

    // Refs
    seatCanvasRef,

    // Handlers
    handleBrandSelect,
    handleModelSelect,
    handleYearSelect,
    handleConfigSelect,
    handlePartColorChange,
    handlePriceUpdate,
    handleCaptureScreenshots,
  }
}
