"use client"

import { Box, Drawer, useTheme } from "@mui/material"
import { AnimatePresence, motion } from "framer-motion"
import { useRouter } from "next/navigation"

import { useSeatConfigurator } from "../hooks/use-seat-configurator"
import { BrandSidebar } from "./brand-sidebar"
import { useThemeMode } from "./mui-provider"
import { PartSelector } from "./part-selector"
import { SeatCanvas } from "./seat-canvas"
import { ConfiguratorHeader } from "./seat-configurator/configurator-header"
import { MobileControls } from "./seat-configurator/mobile-controls"
import { PartSelectionIcons } from "./seat-configurator/part-selection-icons"
import { PriceDisplay } from "./seat-configurator/price-display"
import { SeatSelectionTabs } from "./seat-configurator/seat-selection-tabs"

// Re-export types if needed by other components, or keep them here if used explicitly
export type { SeatPart, SeatSelection, Step } from "../hooks/use-seat-configurator"

export default function SeatConfigurator() {
  // const { mode } = useThemeMode() // Removed unused
  // const theme = useTheme() // Removed unused
  const router = useRouter()

  const {
    // State
    selectedBrand,
    selectedModel,
    selectedYear,
    activeStep,
    activePart,
    seatSelection,
    designTab,
    partColors,
    partColors,
    // basePrice, // Removed unused
    totalPrice,
    isMember,
    showBrandSidebar,
    showPartSelector,
    isSelectionComplete,
    isMobile,
    sidebarWidth,
    partSelectorWidth,

    // Setters
    setActiveStep,
    setActivePart,
    setActivePart,
    // setDesignTab, // Removed unused
    setShowBrandSidebar,
    setShowPartSelector,
    setSeatSelection,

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
  } = useSeatConfigurator()

  const handleBuyNow = async () => {
    // 1. Capture screenshot(s)
    const screenshots = await handleCaptureScreenshots()

    // 2. Prepare checkout payload
    const checkoutData = {
      vehicleInfo: {
        brand: selectedBrand || "Unknown",
        model: selectedModel || "Unknown",
        year: selectedYear || "Unknown",
      },
      seatSelection,
      partColors,
      totalPrice,
      seatPreviewImages: screenshots,
      appliedMaterials: null, // If tracking exact materials, pass here
    }

    // 3. Save to storage & Navigate
    sessionStorage.setItem("checkoutData", JSON.stringify(checkoutData))
    router.push("/checkout")
  }

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden", bgcolor: "grey.100" }}>
      {/* 1. Left Sidebar: Brand/Model Selection */}
      <AnimatePresence mode="wait">
        {(showBrandSidebar || !isSelectionComplete) && (
          <motion.div
            initial={{ x: -sidebarWidth, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -sidebarWidth, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            style={{
              position: isMobile ? "fixed" : "relative",
              zIndex: 30,
              height: "100%",
            }}
          >
            <BrandSidebar
              activeStep={activeStep}
              setActiveStep={setActiveStep}
              selectedBrand={selectedBrand}
              selectedModel={selectedModel}
              selectedYear={selectedYear}
              onBrandSelect={handleBrandSelect}
              onModelSelect={handleModelSelect}
              onYearSelect={handleYearSelect}
              onConfigSelect={handleConfigSelect}
              onBack={() => {
                if (activeStep === "model") setActiveStep("brand")
                if (activeStep === "year") setActiveStep("model")
                if (activeStep === "config") setActiveStep("year")
              }}
              onClose={() => setShowBrandSidebar(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Main Configurator Area */}
      <Box sx={{ flex: 1, position: "relative", height: "100%" }}>
        {/* Header Overlay */}
        {isSelectionComplete && selectedBrand && selectedModel && (
          <ConfiguratorHeader
            logo={undefined} // Logo not available in string-only mode
            brand={selectedBrand}
            model={selectedModel}
            year={selectedYear || ""}
          />
        )}

        {/* 3D Canvas */}
        <Box
          sx={{
            width: "100%",
            height: "100%",
            position: "absolute",
            top: 0,
            left: 0,
          }}
        >
          <SeatCanvas
            ref={seatCanvasRef}
            activePart={activePart}
            partColors={partColors}
            seatSelection={seatSelection}
          />
        </Box>

        {/* UI Controls (Visible only when selection complete) */}
        <AnimatePresence>
          {isSelectionComplete && (
            <>
              {/* Floating Price & Buy Button - Only visible when sidebar is closed */}
              {!showPartSelector && (
                <Box
                  component={motion.div}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  sx={{ position: "absolute", top: 30, right: 30, zIndex: 10 }}
                >
                  <PriceDisplay price={totalPrice} onBuyNow={handleBuyNow} />
                </Box>
              )}

              {/* Bottom Tabs: Seat Selection */}
              <SeatSelectionTabs seatSelection={seatSelection} onSelect={setSeatSelection} />

              {/* Right Side: Part Selection Icons (Desktop) */}
              <Box
                component={motion.div}
                animate={{
                  right: showPartSelector ? partSelectorWidth + 30 : 30,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                sx={{
                  display: { xs: "none", md: "block" },
                  position: "absolute",
                  top: "50%",
                  transform: "translateY(-50%)",
                  zIndex: 10,
                }}
              >
                <PartSelectionIcons
                  activePart={activePart}
                  onPartSelect={(part) => {
                    setActivePart(part)
                    setShowPartSelector(true)
                  }}
                  partColors={partColors}
                />
              </Box>

              {/* Mobile Controls */}
              <MobileControls
                onToggleSidebar={() => setShowBrandSidebar(true)}
                onTogglePartSelector={() => setShowPartSelector(true)}
              />
            </>
          )}
        </AnimatePresence>
      </Box>

      {/* 3. Right Sidebar: Part/Material Customization */}
      <Drawer
        anchor="right"
        open={showPartSelector}
        onClose={() => setShowPartSelector(false)}
        variant={isMobile ? "temporary" : "persistent"}
        PaperProps={{
          sx: {
            width: partSelectorWidth,
            borderLeft: "none",
            boxShadow: "-4px 0 20px rgba(0,0,0,0.1)",
          },
        }}
      >
        <PartSelector
          activePart={activePart}
          setActivePart={setActivePart}
          designTab={designTab}
          // onDesignChange removed as it is not part of PartSelectorProps
          onColorChange={handlePartColorChange}
          onPriceUpdate={handlePriceUpdate}
          totalPrice={totalPrice} // Changed from basePrice to totalPrice or passed explicitly
          // BasePrice was passed as basePrice, but interface asks for totalPrice?
          // Interface: totalPrice?: number. BasePrice not in interface?
          // Let's check PartSelectorProps again: totalPrice?: number.
          // So passing basePrice={basePrice} was wrong.
          partColors={partColors} // Interface: partColors: { ... }
          // selectedColors={partColors} // Wrong prop name
          isMember={isMember}
          // onClose removed
        />
      </Drawer>
    </Box>
  )
}
