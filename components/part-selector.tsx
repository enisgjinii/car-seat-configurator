"use client"

import AirlineSeatReclineExtraIcon from "@mui/icons-material/AirlineSeatReclineExtra"
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"
import ChairIcon from "@mui/icons-material/Chair"
import DoneIcon from "@mui/icons-material/Done"
import ReplyIcon from "@mui/icons-material/Reply"
import WeekendIcon from "@mui/icons-material/Weekend"
import {
  Alert,
  Box,
  IconButton,
  Snackbar,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import { useRouter } from "next/navigation"
import { useCallback, useState } from "react"

// cspell:disable-next-line
import { AICustomizer } from "./part-selector/ai-customizer"
import { CopyDialog } from "./part-selector/copy-dialog"
import { HeadrestUVDisplay } from "./part-selector/headrest-uv-display"
import { MaterialGrid } from "./part-selector/material-grid"
import { MemberLockDialog } from "./part-selector/member-lock-dialog"
import type { SeatPart, SeatSelection } from "./seat-configurator"
import type { IndividualSeat } from "../hooks/use-seat-configurator"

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
}

// Seat part configuration with icons
const seatParts: { id: SeatPart; label: string; icon: React.ReactNode; designLabel: string }[] = [
  { id: "center", label: "Middle", designLabel: "middle", icon: <WeekendIcon /> },
  { id: "side", label: "Side", designLabel: "side", icon: <AirlineSeatReclineExtraIcon /> },
  { id: "thread", label: "Thread Section", designLabel: "thread", icon: <AutoAwesomeIcon /> },
  { id: "head", label: "Headrest", designLabel: "headrest", icon: <ChairIcon /> },
]

type SidebarTab = "material" | "customise"

type AppliedMaterials = {
  center: { id: string; price: number } | null
  side: { id: string; price: number } | null
  thread: { id: string; price: number } | null
  head: { id: string; price: number } | null
}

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
}: PartSelectorProps) {
  const theme = useTheme()
  const router = useRouter()
  const isMobile = useMediaQuery(theme.breakpoints.down("md"))

  const [activeTab, setActiveTab] = useState<SidebarTab>("material")
  const [selectedMaterial, setSelectedMaterial] = useState<string | null>(null)

  // Track selected design for the 2-step material selection
  const [selectedDesignId, setSelectedDesignId] = useState<string | null>(null)

  // Track applied materials to prevent price inflation
  const [appliedMaterials, setAppliedMaterials] = useState<AppliedMaterials>({
    center: null,
    side: null,
    thread: null,
    head: null,
  })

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

  const isFullSetMode = seatSelection === "full_5" || seatSelection === "full_7"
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

    setSelectedMaterial(materialId)

    if (individualSeat === "all") {
      // Apply to all parts when editing all seats
      if (activePart === "thread") {
        applyMaterialToParts(["thread"], materialId, color, effectivePrice)
      } else {
        applyMaterialToParts(["center", "side", "head"], materialId, color, effectivePrice)
      }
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
        // Copy to all seats - apply to all parts except thread
        if (part === "thread") {
          applyMaterialToParts(["thread"], materialId, color, price)
        } else {
          applyMaterialToParts(["center", "side", "head"], materialId, color, price)
        }
        setSnackbar({ open: true, message: "Applied to all seats", severity: "success" })
      } else {
        // Apply to individual seat only
        applyMaterialToParts([part], materialId, color, price)
        const seatLabel =
          individualSeat === "driver"
            ? "driver"
            : individualSeat === "passenger"
              ? "passenger"
              : "rear"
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
        if (onCaptureScreenshots) {
          const screenshots = await onCaptureScreenshots()
          const checkoutData = {
            vehicleInfo,
            partColors,
            seatSelection,
            totalPrice,
            seatPreviewImages: screenshots,
            appliedMaterials,
          }
          sessionStorage.setItem("checkoutData", JSON.stringify(checkoutData))
          router.push("/checkout")
        }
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
      {/* ALWAYS SHOW Top Parts Tabs for Desktop and Mobile */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          px: 2,
          py: 2,
          borderBottom: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          gap: 1,
        }}
      >
        {seatParts
          .filter((p) => !isMobile || p.id !== "head")
          .map((part) => (
            <Box
              key={part.id}
              onClick={() => {
                setActivePart(part.id)
                setActiveTab("material")
                setSelectedDesignId(null) // Reset on part change
              }}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                flex: 1,
                gap: 0.5,
                cursor: "pointer",
                color: activePart === part.id ? "text.primary" : "text.secondary",
                opacity: activePart === part.id ? 1 : 0.6,
                transition: "all 0.2s",
              }}
            >
              {/* Minimal icon representation */}
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {part.icon}
              </Box>
              <Typography
                variant="caption"
                sx={{
                  fontSize: { xs: 10, sm: 12 },
                  fontWeight: activePart === part.id ? 600 : 400,
                  textAlign: "center",
                  lineHeight: 1.1,
                }}
              >
                {part.label}
              </Typography>
            </Box>
          ))}
      </Box>

      {/* "Please select the material..." Text */}
      <Box sx={{ bgcolor: "#f5f5f5", px: 2, py: 1.5, textAlign: "center" }}>
        <Typography
          variant="body2"
          sx={{
            color: "error.main",
            fontWeight: 500,
            fontSize: 13,
            lineHeight: 1.4,
            maxWidth: 240,
            margin: "0 auto",
          }}
        >
          {`Please select the material that will go in the ${currentPartData?.designLabel} section of your seat.`}
        </Typography>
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
              selectedMaterial={selectedMaterial}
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
            {/* Sticky UV Map Display */}
            <Box sx={{ p: { xs: 1.5, md: 2 }, pb: 0, flexShrink: 0 }}>
              <HeadrestUVDisplay appliedTextureUrl={partColors.head} />
            </Box>

            {/* cspell:disable-next-line */}
            {/* AI Customizer scrollable content */}
            <Box sx={{ flex: 1, overflow: "auto" }}>
              <AICustomizer
                onApply={(url) => {
                  onColorChange("head", url)
                  setSnackbar({
                    open: true,
                    message: "Design applied to headrest!",
                    severity: "success",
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
          p: 2,
          pb: { xs: 4, sm: 2 }, // Extra padding on mobile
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
          <ReplyIcon sx={{ fontSize: 40 }} />
        </IconButton>

        <IconButton
          onClick={handleNextStep}
          sx={{
            color: "text.primary",
            "&:hover": { bgcolor: "grey.200" },
          }}
        >
          <DoneIcon sx={{ fontSize: 40 }} />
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
