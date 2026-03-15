"use client"

import BookmarkAddOutlinedIcon from "@mui/icons-material/BookmarkAddOutlined"
import BookmarksOutlinedIcon from "@mui/icons-material/BookmarksOutlined"
import { Alert, Box, Button, Drawer, Slide, Snackbar, Stack } from "@mui/material"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"

import { useSeatConfigurator } from "../hooks/use-seat-configurator"
import {
  CHECKOUT_SHARE_QUERY_PARAM,
  createCheckoutData,
  decodeCheckoutDataFromShare,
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
  // const { mode } = useThemeMode() // Removed unused
  // const theme = useTheme() // Removed unused
  const router = useRouter()
  const [showARViewer, setShowARViewer] = useState(false)
  const [savedPresetDialogOpen, setSavedPresetDialogOpen] = useState(false)
  const [savedPresets, setSavedPresets] = useState<SavedCheckoutDesign[]>([])
  const [isSavingPreset, setIsSavingPreset] = useState(false)
  const [snackbar, setSnackbar] = useState<{
    open: boolean
    severity: "success" | "info" | "error"
    message: string
  }>({ open: false, severity: "info", message: "" })

  const {
    // State
    selectedBrand,
    selectedModel,
    selectedYear,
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

  const refreshSavedPresets = useCallback(() => {
    setSavedPresets(readSavedCheckoutDesignsFromLocalStorage())
  }, [])

  useEffect(() => {
    refreshSavedPresets()
  }, [refreshSavedPresets])

  useEffect(() => {
    const params = new URLSearchParams(globalThis.location.search)
    const sharedConfig = params.get(CHECKOUT_SHARE_QUERY_PARAM)
    if (!sharedConfig) return

    const sharedData = decodeCheckoutDataFromShare(sharedConfig)
    if (!sharedData) return

    writeCheckoutDataToSessionStorage(sharedData)
    hydrateFromCheckoutData(sharedData)

    // Keep UI state after hydration, but clean the URL.
    const cleanUrl = new URL(globalThis.location.href)
    cleanUrl.searchParams.delete(CHECKOUT_SHARE_QUERY_PARAM)
    globalThis.history.replaceState({}, "", `${cleanUrl.pathname}${cleanUrl.search}`)
  }, [hydrateFromCheckoutData])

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

  const handleOpenSavedPresets = useCallback(() => {
    refreshSavedPresets()
    setSavedPresetDialogOpen(true)
  }, [refreshSavedPresets])

  const handleSavePreset = useCallback(async () => {
    if (!isSelectionComplete) return

    setIsSavingPreset(true)
    try {
      const savedDesign = saveCheckoutDesignToLocalStorage(buildCurrentCheckoutData())
      if (!savedDesign) {
        setSnackbar({
          open: true,
          severity: "error",
          message: "Could not save this preset. Please try again.",
        })
        return
      }

      refreshSavedPresets()
      setSavedPresetDialogOpen(true)
      setSnackbar({
        open: true,
        severity: "success",
        message: "Preset saved on this device.",
      })
    } finally {
      setIsSavingPreset(false)
    }
  }, [buildCurrentCheckoutData, isSelectionComplete, refreshSavedPresets])

  const handleRestorePreset = useCallback(
    (preset: SavedCheckoutDesign) => {
      writeCheckoutDataToSessionStorage(preset.data)
      hydrateFromCheckoutData(preset.data)
      setSavedPresetDialogOpen(false)
      setSnackbar({
        open: true,
        severity: "success",
        message: "Preset restored. You can keep editing or continue to checkout.",
      })
    },
    [hydrateFromCheckoutData]
  )

  const handleDeletePreset = useCallback((presetId: string) => {
    const updated = deleteSavedCheckoutDesignFromLocalStorage(presetId)
    setSavedPresets(updated)
    setSnackbar({
      open: true,
      severity: "info",
      message: "Preset removed.",
    })
  }, [])

  const handleSharePreset = useCallback(async (preset: SavedCheckoutDesign) => {
    const shareUrl = getCheckoutShareUrl(preset.data)

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({
          title: "MySeat Saved Preset",
          text: "Open this saved seat preset.",
          url: shareUrl,
        })
        setSnackbar({
          open: true,
          severity: "success",
          message: "Preset link shared successfully.",
        })
        return
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl)
        setSnackbar({
          open: true,
          severity: "success",
          message: "Preset link copied to clipboard.",
        })
        return
      }

      globalThis.prompt("Copy this preset link", shareUrl)
      setSnackbar({
        open: true,
        severity: "info",
        message: "Copy the preset link from the dialog.",
      })
    } catch (error_) {
      if (error_ instanceof DOMException && error_.name === "AbortError") {
        setSnackbar({
          open: true,
          severity: "info",
          message: "Sharing canceled.",
        })
        return
      }

      setSnackbar({
        open: true,
        severity: "error",
        message: "Could not share this preset. Please try again.",
      })
    }
  }, [])

  const handleBuyNow = async () => {
    const screenshots = await handleCaptureScreenshots()
    const checkoutData = buildCurrentCheckoutData(screenshots)

    writeCheckoutDataToSessionStorage(checkoutData)
    router.push("/checkout")
  }

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden", bgcolor: "grey.100" }}>
      {/* 1. Left Sidebar: Brand/Model Selection */}
      {/* 1. Left Sidebar: Brand/Model Selection */}
      <Slide
        direction="right"
        in={showBrandSidebar || !isSelectionComplete}
        mountOnEnter
        unmountOnExit
      >
        <Box
          sx={{
            position: isMobile ? "fixed" : "relative",
            zIndex: 30,
            height: "100%",
            width: sidebarWidth, // Ensure width is set
            flexShrink: 0,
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
        </Box>
      </Slide>

      {/* 2. Main Configurator Area */}
      <Box sx={{ flex: 1, position: "relative", height: "100%" }}>
        <Box
          sx={{
            position: "absolute",
            top: { xs: 12, md: 20 },
            right: { xs: 12, md: 20 },
            zIndex: 12,
          }}
        >
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button
              variant="outlined"
              startIcon={<BookmarksOutlinedIcon />}
              onClick={handleOpenSavedPresets}
              sx={{
                bgcolor: "rgba(255,255,255,0.92)",
                backdropFilter: "blur(12px)",
                borderColor: "rgba(0,0,0,0.1)",
                color: "text.primary",
                textTransform: "none",
                boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              }}
            >
              Saved Presets{savedPresets.length > 0 ? ` (${savedPresets.length})` : ""}
            </Button>
            <Button
              variant="contained"
              startIcon={<BookmarkAddOutlinedIcon />}
              onClick={handleSavePreset}
              disabled={!isSelectionComplete || isSavingPreset}
              sx={{
                bgcolor: "black",
                color: "white",
                textTransform: "none",
                boxShadow: "0 10px 24px rgba(0,0,0,0.16)",
                "&:hover": { bgcolor: "#222" },
              }}
            >
              {isSavingPreset ? "Saving..." : "Save Preset"}
            </Button>
          </Stack>
        </Box>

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
                bottom: { xs: "max(8px, env(safe-area-inset-bottom))", md: 16 },
                left: { xs: "50%", md: "auto" },
                right: { xs: "auto", md: showPartSelector ? partSelectorWidth + 20 : 20 },
                transform: { xs: "translateX(-50%)", md: "none" },
                zIndex: 10,
                transition: "right 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                width: "max-content",
                maxWidth: "calc(100% - 16px)",
                px: 0,
                py: 0,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: { xs: 1, sm: 1.5, md: 2 },
                  flexWrap: "nowrap",
                  overflow: "hidden",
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
                zIndex: 10,
                /* Mobile: centered horizontally above bottom bar */
                bottom: { xs: 108, sm: 64, md: "auto" },
                left: { xs: "50%", md: "auto" },
                transform: { xs: "translateX(-50%)", md: "translateY(-50%)" },
                top: { xs: "auto", md: "30%" },
                right: { xs: "auto", md: showPartSelector ? partSelectorWidth + 30 : 30 },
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

            {/* Mobile Controls (hamburger menu) */}
            <MobileControls
              onToggleSidebar={() => setShowBrandSidebar(true)}
              onTogglePartSelector={() => setShowPartSelector(true)}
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

      <SavedPresetsDialog
        open={savedPresetDialogOpen}
        presets={savedPresets}
        onClose={() => setSavedPresetDialogOpen(false)}
        onRestore={handleRestorePreset}
        onShare={handleSharePreset}
        onDelete={handleDeletePreset}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
      >
        <Alert
          onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}
