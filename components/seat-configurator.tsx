"use client"

import { Box, Drawer, Slide, useMediaQuery, useTheme } from "@mui/material"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import { useCallback, useState } from "react"

import { useSeatConfigurator } from "../hooks/use-seat-configurator"
import { createCheckoutData, writeCheckoutDataToSessionStorage } from "../lib/checkout-data"
import { BrandSidebar } from "./brand-sidebar"
import { PartSelector } from "./part-selector"
import { SeatCanvas } from "./seat-canvas"
import { ConfiguratorHeader } from "./seat-configurator/configurator-header"
import { MobileControls } from "./seat-configurator/mobile-controls"
import { PartSelectionIcons } from "./seat-configurator/part-selection-icons"
import { PriceDisplay } from "./seat-configurator/price-display"
import { SeatSelectionTabs } from "./seat-configurator/seat-selection-tabs"

// Dynamically import ARViewer to prevent SSR issues with @google/model-viewer
const ARViewer = dynamic(() => import("./ar-viewer").then((mod) => mod.ARViewer), { ssr: false })

// Re-export types if needed by other components, or keep them here if used explicitly
export type { SeatPart, SeatSelection, Step } from "../hooks/use-seat-configurator"

export default function SeatConfigurator() {
  const theme = useTheme()
  const isCompactLayout = useMediaQuery(theme.breakpoints.down("lg"))
  const router = useRouter()
  const [showARViewer, setShowARViewer] = useState(false)

  const {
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
    appliedMaterials,
    // basePrice, // Removed unused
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
    // setDesignTab, // Removed unused
    setShowBrandSidebar,
    setShowPartSelector,
    setHeadrestDecalSettings,
    setAppliedMaterials,
    // setSeatSelection, // Removed unused
    setIndividualSeat,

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

  const shouldShowSeatModel = Boolean(selectedBrand && selectedModel)

  const buildCurrentCheckoutData = useCallback(
    (seatPreviewImages: string[] = []) =>
      createCheckoutData({
        vehicleInfo: {
          brand: selectedBrand || "Unknown",
          model: selectedModel || "Unknown",
          year: selectedYear || "Unknown",
        },
        seatSelection,
        partColors,
        totalPrice,
        seatPreviewImages,
        appliedMaterials,
        headrestDecalSettings,
      }),
    [
      appliedMaterials,
      headrestDecalSettings,
      partColors,
      seatSelection,
      selectedBrand,
      selectedModel,
      selectedYear,
      totalPrice,
    ]
  )

  const handleBuyNow = async () => {
    const screenshots = await handleCaptureScreenshots()
    const checkoutData = buildCurrentCheckoutData(screenshots)

    writeCheckoutDataToSessionStorage(checkoutData)
    router.push("/checkout")
  }

  return (
    <Box sx={{ display: "flex", height: "100dvh", overflow: "hidden", bgcolor: "grey.100" }}>
      {/* 1. Left Sidebar: Brand/Model Selection */}
      {isCompactLayout ? (
        <Drawer
          anchor="left"
          open={showBrandSidebar || !isSelectionComplete}
          onClose={() => {
            if (isSelectionComplete) {
              setShowBrandSidebar(false)
            }
          }}
          variant="temporary"
          ModalProps={{ keepMounted: true }}
          PaperProps={{
            sx: {
              width: { xs: "100vw", sm: sidebarWidth },
              maxWidth: "100vw",
              borderRight: "none",
              boxShadow: "0 24px 60px rgba(15, 23, 42, 0.16)",
            },
          }}
        >
          <BrandSidebar
            activeStep={activeStep}
            setActiveStep={setActiveStep}
            selectedBrand={selectedBrand}
            selectedModel={selectedModel}
            selectedYear={selectedYear}
            selectedConfig={selectedConfig}
            onBrandSelect={handleBrandSelect}
            onModelSelect={handleModelSelect}
            onYearSelect={handleYearSelect}
            onConfigSelect={handleConfigSelect}
            onBack={() => {
              if (activeStep === "model") setActiveStep("brand")
              if (activeStep === "year") setActiveStep("model")
              if (activeStep === "config") setActiveStep("year")
            }}
            onClose={() => {
              if (isSelectionComplete) {
                setShowBrandSidebar(false)
              }
            }}
          />
        </Drawer>
      ) : (
        <Slide
          direction="right"
          in={showBrandSidebar || !isSelectionComplete}
          mountOnEnter
          unmountOnExit
        >
          <Box
            sx={{
              position: "relative",
              zIndex: 30,
              height: "100%",
              width: sidebarWidth,
              flexShrink: 0,
            }}
          >
            <BrandSidebar
              activeStep={activeStep}
              setActiveStep={setActiveStep}
              selectedBrand={selectedBrand}
              selectedModel={selectedModel}
              selectedYear={selectedYear}
              selectedConfig={selectedConfig}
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
          </Box>
        </Slide>
      )}

      {/* 2. Main Configurator Area */}
      <Box sx={{ flex: 1, position: "relative", height: "100%", minWidth: 0 }}>
        {/* Header Overlay */}
        {isSelectionComplete && selectedBrand && selectedModel && (
          <ConfiguratorHeader
            logo={undefined} // Logo not available in string-only mode
            brand={selectedBrand}
            model={selectedModel}
            year={selectedYear || ""}
            onEditVehicle={() => setShowBrandSidebar(true)}
            showEditButton={!showBrandSidebar}
          />
        )}

        {/* 3D Canvas — leaves room at the bottom for controls */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: { xs: 0, md: showPartSelector ? partSelectorWidth : 0 },
            bottom: 0,
            transition: "right 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          {shouldShowSeatModel ? (
            <SeatCanvas
              ref={seatCanvasRef}
              activePart={activePart}
              partColors={partColors}
              headrestDecalSettings={headrestDecalSettings}
              seatSelection={seatSelection}
            />
          ) : (
            <Box
              sx={{
                width: "100%",
                height: "100%",
                borderRadius: 6,
                border: "1px solid",
                borderColor: "grey.200",
                background: (theme) =>
                  `linear-gradient(135deg, ${theme.palette.grey[100]} 0%, ${theme.palette.grey[200]} 100%)`,
              }}
            />
          )}
        </Box>

        {/* UI Controls (Visible only when selection complete) */}
        {isSelectionComplete && (
          <>
            {/* ── Unified bottom bar (all breakpoints) ── */}
            <Box
              sx={{
                position: "absolute",
                bottom: { xs: "max(10px, env(safe-area-inset-bottom))", sm: 14, md: 16 },
                left: { xs: 8, sm: "50%", md: "auto" },
                right: {
                  xs: 8,
                  sm: "auto",
                  md: showPartSelector && !isCompactLayout ? partSelectorWidth + 20 : 20,
                },
                transform: { xs: "none", sm: "translateX(-50%)", md: "none" },
                zIndex: 10,
                transition: "right 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                width: { xs: "auto", sm: "max-content" },
                maxWidth: { xs: "calc(100% - 16px)", sm: "calc(100% - 24px)" },
                px: 0,
                py: 0,
              }}
            >
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "auto auto" },
                  alignItems: "center",
                  justifyContent: "center",
                  gap: { xs: 1, sm: 1.5, md: 2 },
                  width: "100%",
                }}
              >
                <SeatSelectionTabs selectedSeat={individualSeat} onSelect={setIndividualSeat} />
                <PriceDisplay
                  price={totalPrice}
                  onBuyNow={handleBuyNow}
                  onViewAR={() => setShowARViewer(true)}
                />
              </Box>
            </Box>

            {/* Part Selection Icons */}
            <Box
              sx={{
                position: "absolute",
                /* Desktop: right side, vertical */
                /* Mobile: horizontal row above bottom bar */
                display: "flex",
                flexDirection: { xs: "row", md: "column" },
                gap: { xs: 1, md: 2 },
                flexWrap: { xs: "nowrap", md: "nowrap" },
                overflowX: { xs: "auto", md: "visible" },
                zIndex: 10,
                /* Mobile: centered horizontally above bottom bar */
                bottom: { xs: 112, sm: 76, md: "auto" },
                left: { xs: "50%", md: "auto" },
                transform: { xs: "translateX(-50%)", md: "translateY(-50%)" },
                top: { xs: "auto", md: "30%" },
                right: {
                  xs: "auto",
                  md: showPartSelector && !isCompactLayout ? partSelectorWidth + 30 : 30,
                },
                transition: "right 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                maxWidth: { xs: "calc(100% - 24px)", md: "none" },
                pb: { xs: 0.5, md: 0 },
                pr: { xs: 0.5, md: 0 },
                scrollbarWidth: "none",
                "&::-webkit-scrollbar": {
                  display: "none",
                },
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

            {/* Mobile Controls (hamburger menu) */}
            <MobileControls
              onToggleSidebar={() => setShowBrandSidebar(true)}
              onTogglePartSelector={() => setShowPartSelector(true)}
              showCustomizer={isSelectionComplete}
            />
          </>
        )}
      </Box>

      {/* 3. Right Sidebar: Part/Material Customization */}
      <Drawer
        anchor="right"
        open={showPartSelector}
        onClose={() => setShowPartSelector(false)}
        variant={isMobile ? "temporary" : "persistent"}
        PaperProps={{
          sx: {
            width: { xs: "100vw", sm: isTablet ? 360 : partSelectorWidth, md: partSelectorWidth },
            maxWidth: "100vw",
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
          headrestDecalSettings={headrestDecalSettings}
          onHeadrestDecalSettingsChange={setHeadrestDecalSettings}
          // selectedColors={partColors} // Wrong prop name
          isMember={isMember}
          seatSelection={seatSelection}
          individualSeat={individualSeat}
          vehicleInfo={{
            brand: selectedBrand || "Unknown",
            model: selectedModel || "Unknown",
            year: selectedYear || "Unknown",
          }}
          onCaptureScreenshots={handleCaptureScreenshots}
          appliedMaterials={appliedMaterials}
          onAppliedMaterialsChange={setAppliedMaterials}
          // onClose removed
        />
      </Drawer>

      {/* AR Viewer Dialog */}
      <ARViewer
        partColors={partColors}
        headrestDecalSettings={headrestDecalSettings}
        open={showARViewer}
        onClose={() => setShowARViewer(false)}
      />
    </Box>
  )
}
