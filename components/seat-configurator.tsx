"use client"

import {
  Alert,
  Box,
  Drawer,
  Fade,
  Skeleton,
  Slide,
  Snackbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"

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
import {
  MobileBottomSheet,
  type MobileBottomSheetRef,
  type SnapPoint,
} from "./seat-configurator/mobile-bottom-sheet"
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
    const t = setTimeout(() => setMounted(true), 0)
    return () => clearTimeout(t)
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

  // ── Mobile gesture hint ──
  const [showGestureHint, setShowGestureHint] = useState(false)
  const gestureHintShown = useRef(false)
  useEffect(() => {
    if (isSelectionComplete && isMobile && !gestureHintShown.current) {
      gestureHintShown.current = true
      const timer = setTimeout(() => {
        setShowGestureHint(true)
        setTimeout(() => setShowGestureHint(false), 3500)
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [isSelectionComplete, isMobile])

  // ── Auto-hide header/controls on 3D touch ──
  const [controlsVisible, setControlsVisible] = useState(true)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const handleCanvasPointerDown = useCallback(() => {
    if (!isMobile) return
    setControlsVisible(false)
    setShowGestureHint(false)
    if (hideTimer.current) clearTimeout(hideTimer.current)
  }, [isMobile])
  const handleCanvasPointerUp = useCallback(() => {
    if (!isMobile) return
    if (hideTimer.current) clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => setControlsVisible(true), 1800)
  }, [isMobile])

  // ── Mobile bottom sheet for part selector ──
  const sheetRef = useRef<MobileBottomSheetRef>(null)

  const handleSheetSnapChange = useCallback((_snap: SnapPoint) => {
    // snap state tracked internally by sheet
  }, [])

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
          onPointerDown={handleCanvasPointerDown}
          onPointerUp={handleCanvasPointerUp}
          onPointerLeave={handleCanvasPointerUp}
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            bottom: 0,
            right: { xs: 0, md: showPartSelector ? partSelectorWidth : 0 },
            transition: "right 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          {/* Header Overlay — auto-hides on mobile during 3D interaction */}
          <Fade in={!isMobile || controlsVisible} timeout={300}>
            <Box>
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
            </Box>
          </Fade>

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

          {/* Gesture hint overlay — mobile only, shows once */}
          <Fade in={showGestureHint} timeout={500}>
            <Box
              sx={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                zIndex: 15,
                display: { xs: "flex", md: "none" },
                flexDirection: "column",
                alignItems: "center",
                gap: 1,
                bgcolor: "rgba(0,0,0,0.6)",
                backdropFilter: "blur(10px)",
                borderRadius: 3,
                px: 3,
                py: 2,
                pointerEvents: "none",
              }}
            >
              <Box sx={{ display: "flex", gap: 3 }}>
                <Box sx={{ textAlign: "center" }}>
                  <Typography sx={{ fontSize: 22, lineHeight: 1 }}>
                    <span role="img" aria-label="drag">
                      &#x1F91A;
                    </span>
                  </Typography>
                  <Typography
                    sx={{ color: "white", fontSize: "0.65rem", fontWeight: 600, mt: 0.5 }}
                  >
                    Drag to rotate
                  </Typography>
                </Box>
                <Box sx={{ textAlign: "center" }}>
                  <Typography sx={{ fontSize: 22, lineHeight: 1 }}>
                    <span role="img" aria-label="pinch">
                      &#x1F90F;
                    </span>
                  </Typography>
                  <Typography
                    sx={{ color: "white", fontSize: "0.65rem", fontWeight: 600, mt: 0.5 }}
                  >
                    Pinch to zoom
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Fade>
        </Box>

        {/* Mobile Controls (top-right) — auto-hides during 3D interaction */}
        <Fade in={!isMobile || controlsVisible} timeout={300}>
          <Box>
            <MobileControls
              onToggleSidebar={() => setShowBrandSidebar(true)}
              onTogglePartSelector={() => {
                if (isMobile) {
                  sheetRef.current?.snapTo("full")
                } else {
                  setShowPartSelector(true)
                }
              }}
              showCustomizer={isSelectionComplete}
            />
          </Box>
        </Fade>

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
                appliedMaterials={appliedMaterials}
              />
            </Box>
          </>
        )}

        {/* ── Mobile: Bottom Sheet Part Selector with Snap Points ── */}
        {isMobile && isSelectionComplete && (
          <MobileBottomSheet
            ref={sheetRef}
            peekHeight={120}
            halfHeight="48dvh"
            fullHeight="84dvh"
            defaultSnap="peek"
            onSnapChange={handleSheetSnapChange}
            peekContent={
              <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
                {/* Row 1: Part chips with progress indicators */}
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <Box sx={{ display: "flex", gap: 0.5, flexShrink: 0 }}>
                    <PartSelectionIcons
                      activePart={activePart}
                      onPartSelect={(part) => {
                        setActivePart(part)
                        sheetRef.current?.snapTo("full")
                      }}
                      partColors={partColors}
                      appliedMaterials={appliedMaterials}
                    />
                  </Box>

                  <Box
                    sx={{
                      width: "1px",
                      height: 24,
                      bgcolor: "rgba(0,0,0,0.1)",
                      flexShrink: 0,
                      mx: 0.25,
                    }}
                  />

                  <Box sx={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
                    <SeatSelectionTabs selectedSeat={individualSeat} onSelect={setIndividualSeat} />
                  </Box>
                </Box>

                {/* Row 2: Price + Buy Now */}
                <PriceDisplay
                  price={totalPrice}
                  onBuyNow={handleBuyNow}
                  onViewAR={() => setShowARViewer(true)}
                  onSavePreset={handleSavePreset}
                  onViewPresets={handleOpenPresets}
                />
              </Box>
            }
          >
            <PartSelector
              activePart={activePart}
              setActivePart={setActivePart}
              designTab={designTab}
              onColorChange={handlePartColorChange}
              onPriceUpdate={handlePriceUpdate}
              totalPrice={totalPrice}
              partColors={partColors}
              headrestDecalSettings={headrestDecalSettings}
              onHeadrestDecalSettingsChange={setHeadrestDecalSettings}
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
            />
          </MobileBottomSheet>
        )}
      </Box>

      {/* 3. Right Sidebar: Part/Material Customization (Desktop only) */}
      {!isMobile && (
        <Drawer
          anchor="right"
          open={showPartSelector}
          onClose={() => setShowPartSelector(false)}
          variant="persistent"
          PaperProps={{
            sx: {
              width: isTablet ? 360 : partSelectorWidth,
              borderLeft: "none",
              boxShadow: "-4px 0 20px rgba(0,0,0,0.1)",
            },
          }}
        >
          <PartSelector
            activePart={activePart}
            setActivePart={setActivePart}
            designTab={designTab}
            onColorChange={handlePartColorChange}
            onPriceUpdate={handlePriceUpdate}
            totalPrice={totalPrice}
            partColors={partColors}
            headrestDecalSettings={headrestDecalSettings}
            onHeadrestDecalSettingsChange={setHeadrestDecalSettings}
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
          />
        </Drawer>
      )}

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
