"use client"

import AirlineSeatReclineExtraIcon from "@mui/icons-material/AirlineSeatReclineExtra"
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"
import ChairIcon from "@mui/icons-material/Chair"
import DoneIcon from "@mui/icons-material/Done"
import ReplyIcon from "@mui/icons-material/Reply"
import WeekendIcon from "@mui/icons-material/Weekend"
import { Alert, Box, IconButton, Snackbar, Tab, Tabs, Typography } from "@mui/material"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"

import { createCheckoutData, writeCheckoutDataToSessionStorage } from "@/lib/checkout-data"

import type {
  AppliedMaterials,
  HeadrestDecalSettings,
  IndividualSeat,
} from "../hooks/use-seat-configurator"
// cspell:disable-next-line
import { AICustomizer } from "./part-selector/ai-customizer"
import { CopyDialog } from "./part-selector/copy-dialog"
import { MaterialGrid } from "./part-selector/material-grid"
import { MemberLockDialog } from "./part-selector/member-lock-dialog"
import type { SeatPart, SeatSelection } from "./seat-configurator"

interface PartSelectorProps {
  activePart: SeatPart
  setActivePart: (part: SeatPart) => void
  partColors: {
    center: string
    side: string
    thread: string
    head: string
  }
  onColorChange: (part: SeatPart, color: string) => void
  designTab?: string
  onPriceUpdate?: (additionalPrice: number) => void
  isMember?: boolean
  seatSelection?: SeatSelection
  individualSeat?: IndividualSeat
  vehicleInfo?: {
    brand: string
    model: string
    year: string
  }
  totalPrice?: number
  onCaptureScreenshots?: () => Promise<string[]>
  headrestDecalSettings?: HeadrestDecalSettings
  onHeadrestDecalSettingsChange?: (settings: HeadrestDecalSettings) => void
  appliedMaterials?: AppliedMaterials
  onAppliedMaterialsChange?: (materials: AppliedMaterials) => void
}

// Seat part configuration with icons
const seatParts: { id: SeatPart; label: string; icon: React.ReactNode; designLabel: string }[] = [
  { id: "center", label: "Middle", designLabel: "middle", icon: <WeekendIcon /> },
  { id: "side", label: "Side", designLabel: "side", icon: <AirlineSeatReclineExtraIcon /> },
  { id: "thread", label: "Thread Section", designLabel: "thread", icon: <AutoAwesomeIcon /> },
  { id: "head", label: "Headrest", designLabel: "headrest", icon: <ChairIcon /> },
]

type SidebarTab = "material" | "customise"

export function PartSelector({
  activePart,
  setActivePart,
  partColors,
  onColorChange,
  designTab = "all",
  onPriceUpdate,
  isMember = false,
  seatSelection = "full_5",
  individualSeat = "all",
  vehicleInfo,
  totalPrice = 0,
  onCaptureScreenshots,
  headrestDecalSettings = { offsetX: 0, offsetY: 0, scale: 1, imageUrl: null },
  onHeadrestDecalSettingsChange,
  appliedMaterials: appliedMaterialsProp,
  onAppliedMaterialsChange,
}: PartSelectorProps) {
  const router = useRouter()

  const [activeTab, setActiveTab] = useState<SidebarTab>("material")

  // Track selected design for the 2-step material selection
  const [selectedDesignId, setSelectedDesignId] = useState<string | null>(null)

  // Reset selectedDesignId when activePart changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedDesignId(null)
  }, [activePart])

  // Track applied materials - use prop if provided, otherwise local state
  const [localAppliedMaterials, setLocalAppliedMaterials] = useState<AppliedMaterials>({
    center: null,
    side: null,
    thread: null,
    head: null,
  })
  const appliedMaterials = appliedMaterialsProp ?? localAppliedMaterials
  const setAppliedMaterials = onAppliedMaterialsChange ?? setLocalAppliedMaterials

  // AI Customisation State
  const [hasGeneratedAI, setHasGeneratedAI] = useState(false)

  // Copy to All Dialog
  const [copyDialogOpen, setCopyDialogOpen] = useState(false)
  const [pendingColorChange, setPendingColorChange] = useState<{
    part: SeatPart
    color: string
    materialId: string
    price: number
  } | null>(null)

  // Snackbar for feedback
  const [snackbar, setSnackbar] = useState<{
    open: boolean
    message: string
    severity: "success" | "info" | "warning"
  }>({ open: false, message: "", severity: "info" })

  // Member Lock Dialog
  const [memberLockOpen, setMemberLockOpen] = useState(false)

  const showCustomiseTab = activePart === "head"
  const applyMaterialToParts = (
    parts: SeatPart[],
    materialId: string,
    color: string,
    price: number
  ) => {
    let priceDelta = 0
    const newApplied = { ...appliedMaterials }

    for (const part of parts) {
      const prevPrice = appliedMaterials[part]?.price || 0
      priceDelta += price - prevPrice
      newApplied[part] = { id: materialId, price }
      onColorChange(part, color)
    }

    setAppliedMaterials(newApplied)
    if (priceDelta !== 0 && onPriceUpdate) {
      onPriceUpdate(priceDelta)
    }
  }

  const handleMaterialSelect = (materialId: string, color: string, price: number = 0) => {
    const currentApplied = appliedMaterials[activePart]
    const effectivePrice = price

    if (currentApplied && currentApplied.id === materialId) {
      return
    }

    if (individualSeat === "all") {
      // Apply strictly to the active part, regardless of whether we represent all seats
      applyMaterialToParts([activePart], materialId, color, effectivePrice)
      setSnackbar({ open: true, message: "Applied to all seats", severity: "success" })
    } else {
      // Individual seat editing - show copy dialog
      setPendingColorChange({ part: activePart, color, materialId, price: effectivePrice })
      setCopyDialogOpen(true)
    }
  }

  const handleCopyConfirm = (copyToAll: boolean) => {
    if (pendingColorChange) {
      const { part, color, materialId, price } = pendingColorChange
      if (copyToAll) {
        // Apply strictly to the specific part for all seats
        applyMaterialToParts([part], materialId, color, price)
        setSnackbar({ open: true, message: "Applied to all seats", severity: "success" })
      } else {
        // Apply strictly to the specific part for the individual seat only
        applyMaterialToParts([part], materialId, color, price)
        let seatLabel = "rear"
        if (individualSeat === "driver") seatLabel = "driver"
        else if (individualSeat === "passenger") seatLabel = "passenger"
        setSnackbar({
          open: true,
          message: `Applied to ${seatLabel} seat only`,
          severity: "info",
        })
      }
    }
    setCopyDialogOpen(false)
    setPendingColorChange(null)
  }

  const handleNextStep = async () => {
    const partOrder: SeatPart[] = ["center", "side", "thread", "head"]
    const currentIndex = partOrder.indexOf(activePart)

    // Reset design list view for the next part
    setSelectedDesignId(null)

    if (currentIndex < partOrder.length - 1) {
      const nextPart = partOrder[currentIndex + 1]
      setActivePart(nextPart)
      setActiveTab("material")
      setSnackbar({
        open: true,
        message: `Now customizing: ${seatParts.find((p) => p.id === nextPart)?.label}`,
        severity: "info",
      })
    } else {
      try {
        const screenshots = onCaptureScreenshots ? await onCaptureScreenshots() : []
        const checkoutData = createCheckoutData({
          vehicleInfo: vehicleInfo ?? { brand: "Unknown", model: "Unknown", year: "Unknown" },
          partColors,
          seatSelection,
          totalPrice,
          seatPreviewImages: screenshots,
          appliedMaterials,
          headrestDecalSettings,
        })
        writeCheckoutDataToSessionStorage(checkoutData)
        router.push("/checkout")
      } catch (error) {
        console.error("Error capturing screenshots:", error)
      }
    }
  }

  const handleBack = useCallback(() => {
    if (selectedDesignId) {
      // Go back to design list from color grid
      setSelectedDesignId(null)
    } else {
      // Go back to previous part
      const partOrder: SeatPart[] = ["center", "side", "thread", "head"]
      const currentIndex = partOrder.indexOf(activePart)
      if (currentIndex > 0) {
        setActivePart(partOrder[currentIndex - 1])
        setSelectedDesignId(null)
      }
    }
  }, [selectedDesignId, activePart, setActivePart])

  const currentPartData = seatParts.find((p) => p.id === activePart)
  const isHeadrestCustomizeView = showCustomiseTab && activeTab === "customise"
  let sidebarMessage = `Select the material for the ${currentPartData?.designLabel} section.`
  if (isHeadrestCustomizeView) {
    sidebarMessage = "Add a logo, gallery patch, or AI design for the headrest."
  }
  const sidebarMessageColor = isHeadrestCustomizeView ? "text.secondary" : "error.main"

  // Progress calculation
  const appliedCount = (["center", "side", "thread", "head"] as SeatPart[]).filter(
    (p) => appliedMaterials[p] != null
  ).length

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        bgcolor: "background.paper",
      }}
    >
      {/* Progress bar + instruction */}
      <Box sx={{ bgcolor: "#f5f5f5", px: 2, py: 1.25, textAlign: "center" }}>
        {/* Progress indicator */}
        <Box
          sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mb: 0.75 }}
        >
          <Box
            sx={{
              flex: 1,
              maxWidth: 160,
              height: 3,
              borderRadius: 2,
              bgcolor: "grey.300",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                width: `${(appliedCount / 4) * 100}%`,
                height: "100%",
                bgcolor: appliedCount === 4 ? "success.main" : "grey.800",
                borderRadius: 2,
                transition: "width 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            />
          </Box>
          <Typography
            sx={{
              fontSize: "0.62rem",
              fontWeight: 700,
              color: "text.disabled",
              letterSpacing: "0.08em",
            }}
          >
            {appliedCount}/4
          </Typography>
        </Box>
        <Typography
          variant="body2"
          sx={{
            color: sidebarMessageColor,
            fontWeight: 500,
            fontSize: 13,
            lineHeight: 1.4,
            maxWidth: 250,
            margin: "0 auto",
          }}
        >
          {sidebarMessage}
        </Typography>
      </Box>

      {/* Horizontal part tab strip */}
      <Box
        sx={{
          display: "flex",
          gap: 0.5,
          px: 1.5,
          py: 1,
          borderBottom: "1px solid",
          borderColor: "divider",
          overflowX: "auto",
          flexShrink: 0,
          "&::-webkit-scrollbar": { display: "none" },
          scrollbarWidth: "none",
        }}
      >
        {seatParts.map((part) => {
          const isActive = activePart === part.id
          const isApplied = appliedMaterials[part.id] != null
          return (
            <Box
              key={part.id}
              onClick={() => {
                setActivePart(part.id)
                setActiveTab("material")
                setSelectedDesignId(null)
              }}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                px: 1.25,
                py: 0.5,
                borderRadius: "8px",
                cursor: "pointer",
                flexShrink: 0,
                bgcolor: isActive ? "grey.900" : "rgba(0,0,0,0.04)",
                color: isActive ? "white" : "text.secondary",
                border: "1px solid",
                borderColor: isActive ? "grey.900" : "rgba(0,0,0,0.08)",
                transition: "all 0.15s ease",
                "&:hover": {
                  bgcolor: isActive ? "grey.900" : "rgba(0,0,0,0.08)",
                },
                "&:active": { transform: "scale(0.96)" },
              }}
            >
              <Box sx={{ "& svg": { fontSize: 16 } }}>{part.icon}</Box>
              <Typography sx={{ fontSize: "0.72rem", fontWeight: 600, whiteSpace: "nowrap" }}>
                {part.label}
              </Typography>
              {isApplied && (
                <DoneIcon
                  sx={{ fontSize: 13, color: isActive ? "rgba(255,255,255,0.7)" : "success.main" }}
                />
              )}
            </Box>
          )
        })}
      </Box>

      {/* Tabs - Only show Customize tab for Headrest */}
      {showCustomiseTab && (
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          variant="fullWidth"
          sx={{
            borderBottom: 1,
            borderColor: "divider",
            minHeight: { xs: 40, md: 48 },
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 600,
              fontSize: { xs: 12, md: 14 },
              minHeight: { xs: 40, md: 48 },
            },
          }}
        >
          <Tab label="Material & Color" value="material" />
          <Tab label="Customize Patch" value="customise" />
        </Tabs>
      )}

      {/* Tab Content */}
      <Box sx={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>
        {activeTab === "material" && (
          <Box sx={{ p: { xs: 1.5, md: 2 }, flex: 1 }}>
            {/* The 2-step material selection interface */}
            <MaterialGrid
              activePart={activePart}
              partColor={partColors[activePart]}
              onSelect={handleMaterialSelect}
              selectedDesignId={selectedDesignId}
              onDesignSelect={setSelectedDesignId}
            />
          </Box>
        )}

        {/* CUSTOMISE TAB (AI Generator) - HEADREST ONLY */}
        {activeTab === "customise" && showCustomiseTab && (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              overflow: "auto",
            }}
          >
            {/* cspell:disable-next-line */}
            {/* AI customization content */}
            <Box sx={{ flex: 1, overflow: "auto" }}>
              {/* cspell:disable-next-line */}
              <AICustomizer
                value={headrestDecalSettings.imageUrl ?? null}
                disabled={false}
                settings={headrestDecalSettings}
                onSettingsChange={(settings) => onHeadrestDecalSettingsChange?.(settings)}
                onApply={(url) => {
                  onHeadrestDecalSettingsChange?.({
                    ...headrestDecalSettings,
                    imageUrl: url,
                  })
                }}
                onPriceUpdate={onPriceUpdate}
                hasGenerated={hasGeneratedAI}
                setHasGenerated={setHasGeneratedAI}
                showMessage={(msg, severity) => setSnackbar({ open: true, message: msg, severity })}
              />
            </Box>
          </Box>
        )}
      </Box>

      {/* FOOTER: Custom Back/Next Icons */}
      <Box
        sx={{
          p: { xs: 1.5, sm: 2 },
          pb: { xs: "max(16px, env(safe-area-inset-bottom))", sm: 2 },
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          bgcolor: "background.paper",
          borderTop: 1,
          borderColor: "divider",
        }}
      >
        <IconButton
          onClick={handleBack}
          sx={{
            color: "text.primary",
            "&:hover": { bgcolor: "grey.200" },
          }}
        >
          <ReplyIcon sx={{ fontSize: { xs: 34, sm: 40 } }} />
        </IconButton>

        <IconButton
          onClick={handleNextStep}
          sx={{
            color: "text.primary",
            "&:hover": { bgcolor: "grey.200" },
          }}
        >
          <DoneIcon sx={{ fontSize: { xs: 34, sm: 40 } }} />
        </IconButton>
      </Box>

      {/* Modals */}
      <CopyDialog open={copyDialogOpen} onClose={handleCopyConfirm} designTab={individualSeat} />
      <MemberLockDialog open={memberLockOpen} onClose={() => setMemberLockOpen(false)} />

      {/* Snackbar for feedback */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          severity={snackbar.severity}
          sx={{ width: "100%" }}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}
