"use client"

import {
  Alert,
  Box,
  Drawer,
  Skeleton,
  Slide,
  Snackbar,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"

import { useSeatConfigurator } from "../hooks/use-seat-configurator"
import {
  createCheckoutData,
  deleteSavedCheckoutDesignFromLocalStorage,
  getCheckoutShareUrl,
  readSavedCheckoutDesignsFromLocalStorage,
  saveCheckoutDesignToLocalStorage,
  type SavedCheckoutDesign,
  writeCheckoutDataToSessionStorage,
} from "../lib/checkout-data"
import { BrandSidebar } from "./brand-sidebar"
import { PartSelector } from "./part-selector"
import { SeatCanvas } from "./seat-canvas"
import { ConfiguratorHeader } from "./seat-configurator/configurator-header"
import { MobileControls } from "./seat-configurator/mobile-controls"
import { PartSelectionIcons } from "./seat-configurator/part-selection-icons"
import { PriceDisplay } from "./seat-configurator/price-display"
import { SavedPresetsDialog } from "./seat-configurator/saved-presets-dialog"
import { SeatSelectionTabs } from "./seat-configurator/seat-selection-tabs"

// Dynamically import ARViewer to prevent SSR issues with @google/model-viewer
const ARViewer = dynamic(() => import("./ar-viewer").then((mod) => mod.ARViewer), { ssr: false })

// Re-export types if needed by other components, or keep them here if used explicitly
export type { SeatPart, SeatSelection, Step } from "../hooks/use-seat-configurator"

export default function SeatConfigurator() {
  const theme = useTheme()
  const isCompactLayout = useMediaQuery(theme.breakpoints.down("lg"))
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])
  const [showARViewer, setShowARViewer] = useState(false)
  const [showPresetsDialog, setShowPresetsDialog] = useState(false)
  const [savedPresets, setSavedPresets] = useState<SavedCheckoutDesign[]>([])
  const [snackbar, setSnackbar] = useState<{
    open: boolean
    severity: "success" | "info" | "error"
    message: string
  }>({ open: false, severity: "success", message: "" })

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
    hydrateFromCheckoutData,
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

  const handleSavePreset = useCallback(async () => {
    // Save without screenshots so the preset is lightweight
    const checkoutData = buildCurrentCheckoutData([])
    const saved = saveCheckoutDesignToLocalStorage(checkoutData)
    if (saved) {
      setSnackbar({
        open: true,
        severity: "success",
        message: "Preset saved — find it in your saved presets.",
      })
    } else {
      setSnackbar({
        open: true,
        severity: "error",
        message: "Could not save preset. Please try again.",
      })
    }
  }, [buildCurrentCheckoutData])

  const handleOpenPresets = useCallback(() => {
    setSavedPresets(readSavedCheckoutDesignsFromLocalStorage())
    setShowPresetsDialog(true)
  }, [])

  const handleRestorePreset = useCallback(
    (preset: SavedCheckoutDesign) => {
      hydrateFromCheckoutData(preset.data)
      setShowPresetsDialog(false)
      setSnackbar({ open: true, severity: "success", message: "Preset restored successfully." })
    },
    [hydrateFromCheckoutData]
  )

  const handleSharePreset = useCallback(async (preset: SavedCheckoutDesign) => {
    const url = getCheckoutShareUrl(preset.data)
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
        setSnackbar({ open: true, severity: "info", message: "Share link copied to clipboard." })
      } else {
        globalThis.prompt("Copy this design link", url)
      }
    } catch {
      setSnackbar({ open: true, severity: "error", message: "Could not copy link." })
    }
  }, [])

  const handleDeletePreset = useCallback((presetId: string) => {
    const updated = deleteSavedCheckoutDesignFromLocalStorage(presetId)
    setSavedPresets(updated)
  }, [])

  /* ── Pre-hydration skeleton — prevents SSR anchor flash ── */
  if (!mounted) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100dvh",
          overflow: "hidden",
          bgcolor: "grey.100",
        }}
      >
        {/* Canvas area placeholder */}
        <Box
          sx={{
            flex: 1,
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Skeleton
            variant="rectangular"
            width="100%"
            height="100%"
            sx={{ transform: "none", bgcolor: "grey.200" }}
          />
        </Box>

        {/* Bottom sheet skeleton */}
        <Box
          sx={{
            bgcolor: "background.paper",
            borderRadius: "20px 20px 0 0",
            boxShadow: "0 -4px 30px rgba(0,0,0,0.14)",
            px: 2.5,
            pt: 1.5,
            pb: 4,
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
          }}
        >
          {/* Handle */}
          <Box sx={{ display: "flex", justifyContent: "center", mb: 0.5 }}>
            <Box sx={{ width: 36, height: 4, borderRadius: 2, bgcolor: "grey.300" }} />
          </Box>
          {/* Logo */}
          <Skeleton
            variant="rectangular"
            width={80}
            height={28}
            sx={{ mx: "auto", borderRadius: 1 }}
          />
          {/* Title */}
          <Skeleton variant="text" width={140} height={24} />
          {/* Dropdowns */}
          <Skeleton variant="rectangular" height={44} sx={{ borderRadius: 1 }} />
          <Skeleton variant="rectangular" height={44} sx={{ borderRadius: 1 }} />
          <Skeleton variant="rectangular" height={44} sx={{ borderRadius: 1 }} />
        </Box>
      </Box>
    )
  }

  return (
    <Box sx={{ display: "flex", height: "100dvh", overflow: "hidden", bgcolor: "grey.100" }}>
      {/* 1. Left Sidebar: Brand/Model Selection */}
      {isCompactLayout ? (
        <Drawer
          anchor="bottom"
          open={showBrandSidebar || !isSelectionComplete}
          onClose={() => {
            if (isSelectionComplete) {
              setShowBrandSidebar(false)
            }
          }}
          variant="temporary"
          hideBackdrop={!isSelectionComplete}
          ModalProps={{ keepMounted: true }}
          PaperProps={{
            sx: {
              width: "100%",
              maxHeight: "74dvh",
              borderRadius: "20px 20px 0 0",
              boxShadow: "0 -4px 30px rgba(0,0,0,0.14)",
              overflow: "hidden",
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
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          height: "100%",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* 3D Canvas — full bleed everywhere */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            bottom: 0,
            right: { xs: 0, md: showPartSelector ? partSelectorWidth : 0 },
            transition: "right 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          {/* Header Overlay */}
          {isSelectionComplete && selectedBrand && selectedModel && (
            <ConfiguratorHeader
              logo={undefined}
              brand={selectedBrand}
              model={selectedModel}
              year={selectedYear || ""}
              onEditVehicle={() => setShowBrandSidebar(true)}
              showEditButton={!showBrandSidebar}
            />
          )}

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
                background: (theme) =>
                  `linear-gradient(135deg, ${theme.palette.grey[100]} 0%, ${theme.palette.grey[200]} 100%)`,
              }}
            />
          )}
        </Box>

        {/* Mobile Controls (top-right) */}
        <MobileControls
          onToggleSidebar={() => setShowBrandSidebar(true)}
          onTogglePartSelector={() => setShowPartSelector(true)}
          showCustomizer={isSelectionComplete}
        />

        {/* ── Desktop-only floating controls ── */}
        {isSelectionComplete && (
          <>
            {/* Desktop bottom bar */}
            <Box
              sx={{
                display: { xs: "none", md: "block" },
                position: "absolute",
                bottom: 16,
                right: showPartSelector && !isCompactLayout ? partSelectorWidth + 16 : 16,
                zIndex: 10,
                transition: "right 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <SeatSelectionTabs selectedSeat={individualSeat} onSelect={setIndividualSeat} />
                <PriceDisplay
                  price={totalPrice}
                  onBuyNow={handleBuyNow}
                  onViewAR={() => setShowARViewer(true)}
                  onSavePreset={handleSavePreset}
                  onViewPresets={handleOpenPresets}
                />
              </Box>
            </Box>

            {/* Desktop part icons */}
            <Box
              sx={{
                display: { xs: "none", md: "flex" },
                position: "absolute",
                flexDirection: "column",
                gap: 1.5,
                zIndex: 10,
                top: "30%",
                transform: "translateY(-50%)",
                right: showPartSelector && !isCompactLayout ? partSelectorWidth + 24 : 24,
                transition: "right 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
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
          </>
        )}

        {/* ── Mobile compact bottom toolbar ── */}
        {isSelectionComplete && (
          <Box
            sx={{
              display: { xs: "flex", md: "none" },
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              flexDirection: "column",
              zIndex: 10,
              bgcolor: "rgba(255,255,255,0.97)",
              backdropFilter: "blur(20px)",
              borderTop: "1px solid rgba(0,0,0,0.07)",
              pb: "max(8px, env(safe-area-inset-bottom))",
              pt: 0.75,
              px: 1,
              gap: 0.75,
            }}
          >
            {/* Row 1: Part icons | vertical rule | Seat tabs */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
              <Box sx={{ display: "flex", gap: 0.5, flexShrink: 0 }}>
                <PartSelectionIcons
                  activePart={activePart}
                  onPartSelect={(part) => {
                    setActivePart(part)
                    setShowPartSelector(true)
                  }}
                  partColors={partColors}
                />
              </Box>

              <Box sx={{ width: "1px", height: 24, bgcolor: "rgba(0,0,0,0.1)", flexShrink: 0 }} />

              {/* Seat tabs — fill remaining */}
              <Box sx={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
                <SeatSelectionTabs selectedSeat={individualSeat} onSelect={setIndividualSeat} />
              </Box>
            </Box>

            {/* Row 2: Price + actions */}
            <PriceDisplay
              price={totalPrice}
              onBuyNow={handleBuyNow}
              onViewAR={() => setShowARViewer(true)}
              onSavePreset={handleSavePreset}
              onViewPresets={handleOpenPresets}
            />
          </Box>
        )}
      </Box>

      {/* 3. Right Sidebar: Part/Material Customization */}
      <Drawer
        anchor={isMobile ? "bottom" : "right"}
        open={showPartSelector}
        onClose={() => setShowPartSelector(false)}
        variant={isMobile ? "temporary" : "persistent"}
        PaperProps={{
          sx: isMobile
            ? {
                width: "100%",
                maxHeight: "82dvh",
                borderRadius: "20px 20px 0 0",
                boxShadow: "0 -4px 30px rgba(0,0,0,0.14)",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }
            : {
                width: isTablet ? 360 : partSelectorWidth,
                borderLeft: "none",
                boxShadow: "-4px 0 20px rgba(0,0,0,0.1)",
              },
        }}
      >
        {/* Bottom sheet handle — mobile only */}
        {isMobile && (
          <Box sx={{ display: "flex", justifyContent: "center", pt: 1.25, pb: 0.5, flexShrink: 0 }}>
            <Box sx={{ width: 36, height: 4, borderRadius: 2, bgcolor: "grey.300" }} />
          </Box>
        )}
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

      {/* Saved Presets Dialog */}
      <SavedPresetsDialog
        open={showPresetsDialog}
        presets={savedPresets}
        onClose={() => setShowPresetsDialog(false)}
        onRestore={handleRestorePreset}
        onShare={handleSharePreset}
        onDelete={handleDeletePreset}
      />

      {/* Global snackbar for save/share feedback */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}
