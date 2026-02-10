"use client"

import AirlineSeatReclineExtraIcon from "@mui/icons-material/AirlineSeatReclineExtra"
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"
import ChairIcon from "@mui/icons-material/Chair"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart"
import WeekendIcon from "@mui/icons-material/Weekend"
import {
  Alert,
  Box,
  Button,
  Snackbar,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import { useRouter } from "next/navigation"
import { useState } from "react"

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
  designTab?: string // "all", "drivers", "passenger", "rear"
  onPriceUpdate?: (additionalPrice: number) => void
  isMember?: boolean
  seatSelection?: SeatSelection
  vehicleInfo?: {
    brand: string
    model: string
    year: string
  }
  totalPrice?: number
  onCaptureScreenshots?: () => Promise<string[]>
}

// Thread color options (needed for labels in footer)
const threadColors = [
  { id: "white", color: "#ffffff", name: "White Thread", price: 0 },
  { id: "ivory", color: "#fffff0", name: "Ivory Thread", price: 0 },
  { id: "black", color: "#1a1a1a", name: "Black Thread", price: 0 },
  { id: "red", color: "#ff0000", name: "Red Thread", price: 15 },
  { id: "lightblue", color: "#87ceeb", name: "Light Blue Thread", price: 15 },
  { id: "tan", color: "#d2b48c", name: "Tan Thread", price: 10 },
  { id: "brown", color: "#8b4513", name: "Brown Thread", price: 10 },
  { id: "coffee", color: "#6f4e37", name: "Coffee Thread", price: 10 },
]

// Leather materials (needed for labels in footer)
const leatherMaterials = [
  { id: "white-leather", color: "#ffffff", name: "White Leather", price: 0 },
  { id: "cream-leather", color: "#f5f5dc", name: "Cream Leather", price: 0 },
  { id: "beige-leather", color: "#d4c4a8", name: "Beige Leather", price: 0 },
  { id: "lightgray-leather", color: "#c0c0c0", name: "Light Gray Leather", price: 0 },
  { id: "gray-leather", color: "#808080", name: "Gray Leather", price: 0 },
  { id: "charcoal-leather", color: "#36454f", name: "Charcoal Leather", price: 25 },
  { id: "black-leather", color: "#1a1a1a", name: "Black Leather", price: 0 },
  { id: "brown-leather", color: "#8b4513", name: "Brown Leather", price: 25 },
  { id: "tan-leather", color: "#d2b48c", name: "Tan Leather", price: 15 },
  { id: "burgundy-leather", color: "#800020", name: "Burgundy Leather", price: 50 },
  { id: "red-leather", color: "#8b0000", name: "Red Leather", price: 50 },
  { id: "navy-leather", color: "#1e3a5f", name: "Navy Blue Leather", price: 35 },
  { id: "orange-leather", color: "#ff8c00", name: "Orange Leather", price: 75 },
  { id: "green-leather", color: "#2e8b57", name: "Forest Green Leather", price: 50 },
  { id: "teal-leather", color: "#008080", name: "Teal Leather", price: 50 },
  { id: "indigo-leather", color: "#4b0082", name: "Indigo Leather", price: 75 },
]

// Seat part configuration with icons
const seatParts: { id: SeatPart; label: string; icon: React.ReactNode }[] = [
  { id: "center", label: "Center", icon: <WeekendIcon /> },
  { id: "side", label: "Sides", icon: <AirlineSeatReclineExtraIcon /> },
  { id: "thread", label: "Thread", icon: <AutoAwesomeIcon /> },
  { id: "head", label: "Headrest", icon: <ChairIcon /> },
]

type SidebarTab = "material" | "customise"

// Track applied materials per part to prevent price inflation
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
  vehicleInfo,
  totalPrice = 0,
  onCaptureScreenshots,
}: PartSelectorProps) {
  const theme = useTheme()
  const router = useRouter()
  const isMobile = useMediaQuery(theme.breakpoints.down("md"))

  const [activeTab, setActiveTab] = useState<SidebarTab>("material")
  const [selectedMaterial, setSelectedMaterial] = useState<string | null>(null)

  // Track applied materials to prevent price inflation
  const [appliedMaterials, setAppliedMaterials] = useState<AppliedMaterials>({
    center: null,
    side: null,
    thread: null,
    head: null,
  })

  // AI Customisation State (Headrest only)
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

  // Check if current seat selection is "Full Set" (changes apply to all)
  const isFullSetMode = seatSelection === "full_5" || seatSelection === "full_7"

  // Determine if customise tab should be visible (only for headrest)
  const showCustomiseTab = activePart === "head"

  const applyMaterialToParts = (
    parts: SeatPart[],
    materialId: string,
    color: string,
    price: number
  ) => {
    // Calculate price adjustments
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
    // Check if this material is already applied to this part
    const currentApplied = appliedMaterials[activePart]
    const effectivePrice = price

    // If same material already applied, do nothing (prevent price inflation)
    if (currentApplied && currentApplied.id === materialId) {
      return
    }

    setSelectedMaterial(materialId)

    // In full set mode, apply to all seats automatically
    if (isFullSetMode) {
      if (activePart === "thread") {
        applyMaterialToParts(["thread"], materialId, color, effectivePrice)
      } else {
        // Apply to center, side, and head if full set
        applyMaterialToParts(["center", "side", "head"], materialId, color, effectivePrice)
      }
      setSnackbar({ open: true, message: "Applied to all seats", severity: "success" })
    } else if (seatSelection === "driver_only") {
      // Only driver seat
      applyMaterialToParts([activePart], materialId, color, effectivePrice)
      setSnackbar({ open: true, message: "Applied to driver seat", severity: "success" })
    } else {
      // Driver + Passenger - ask if they want to copy
      setPendingColorChange({ part: activePart, color, materialId, price: effectivePrice })
      setCopyDialogOpen(true)
    }
  }

  const handleCopyConfirm = (copyToAll: boolean) => {
    if (pendingColorChange) {
      const { part, color, materialId, price } = pendingColorChange

      if (copyToAll) {
        // Calculate price delta for center and side
        applyMaterialToParts(["center", "side"], materialId, color, price)
        setSnackbar({ open: true, message: "Applied to all selected seats!", severity: "success" })
      } else {
        // Calculate price delta for single part
        applyMaterialToParts([part], materialId, color, price)
        setSnackbar({
          open: true,
          message: `Applied to ${designTab} seat only`,
          severity: "info",
        })
      }
    }
    setCopyDialogOpen(false)
    setPendingColorChange(null)
  }

  // Navigate to next part in sequence: center -> side -> thread -> head
  const handleNextStep = async () => {
    const partOrder: SeatPart[] = ["center", "side", "thread", "head"]
    const currentIndex = partOrder.indexOf(activePart)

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
      // Last step - capture screenshots then navigate to checkout
      try {
        if (onCaptureScreenshots) {
          const screenshots = await onCaptureScreenshots()

          // Save validation data to sessionStorage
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

  const getNextButtonLabel = () => {
    const partOrder: SeatPart[] = ["center", "side", "thread", "head"]
    const currentIndex = partOrder.indexOf(activePart)

    if (currentIndex < partOrder.length - 1) {
      const nextPart = partOrder[currentIndex + 1]
      return `Next: ${seatParts.find((p) => p.id === nextPart)?.label}`
    }
    return "Review & Checkout"
  }

  const isThreadSelected = activePart === "thread"

  let scopeDescription = ""
  if (isFullSetMode) {
    scopeDescription = "Full Set Mode: Changes apply to all seats"
  } else if (seatSelection === "driver_only") {
    scopeDescription = "Driver Only: Changes apply to driver seat"
  } else {
    scopeDescription = "Front Seats: You'll be asked to copy to all"
  }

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
      {/* Part Selector Icons - Hidden on Desktop since we use floating icons now */}
      {isMobile && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-around",
            p: 1.5,
            borderBottom: 1,
            borderColor: "divider",
            bgcolor: "background.default",
          }}
        >
          {seatParts.map((part) => (
            <Tooltip key={part.id} title={part.label} arrow>
              <Box
                onClick={() => {
                  setActivePart(part.id)
                  setActiveTab("material")
                }}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 0.5,
                  p: 1,
                  borderRadius: 2,
                  cursor: "pointer",
                  bgcolor: activePart === part.id ? "primary.main" : "transparent",
                  color: activePart === part.id ? "primary.contrastText" : "text.secondary",
                  transition: "all 0.2s",
                  minWidth: 60,
                  "&:hover": {
                    bgcolor: activePart === part.id ? "primary.dark" : "action.hover",
                  },
                }}
              >
                <Box sx={{ "& svg": { fontSize: 24 } }}>{part.icon}</Box>
                <Typography
                  variant="caption"
                  sx={{
                    fontSize: 10,
                    fontWeight: activePart === part.id ? 600 : 400,
                  }}
                >
                  {part.label}
                </Typography>
                {activePart === part.id && (
                  <Box
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      bgcolor: "primary.contrastText",
                    }}
                  />
                )}
              </Box>
            </Tooltip>
          ))}
        </Box>
      )}

      {/* Top Tabs - Only show Customise tab for Headrest */}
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
            px: { xs: 1, md: 2 },
          },
        }}
      >
        <Tab label={isThreadSelected ? "Thread" : "Material & Color"} value="material" />
        {showCustomiseTab && <Tab label="Customize Patch" value="customise" />}
      </Tabs>

      {/* Tab Content */}
      <Box sx={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>
        {/* MATERIAL TAB - Streamlined material + color selection */}
        {activeTab === "material" && (
          <Box sx={{ p: { xs: 1.5, md: 2 }, flex: 1 }}>
            <Typography
              variant="subtitle2"
              fontWeight={600}
              sx={{ mb: 1.5, fontSize: { xs: 13, md: 14 } }}
            >
              {isThreadSelected
                ? "Select Thread Color"
                : `Select ${seatParts.find((p) => p.id === activePart)?.label} Material`}
            </Typography>

            {/* Scope indicator */}
            <Box
              sx={{
                mb: 2,
                p: 1,
                borderRadius: 1,
                bgcolor: isFullSetMode ? "success.light" : "info.light",
                border: 1,
                borderColor: isFullSetMode ? "success.main" : "info.main",
              }}
            >
              <Typography variant="caption" fontWeight={500}>
                {scopeDescription}
              </Typography>
            </Box>

            {/* Material/Color Grid - Click to apply instantly */}
            <MaterialGrid
              activePart={activePart}
              selectedMaterial={selectedMaterial}
              partColor={partColors[activePart]}
              onSelect={handleMaterialSelect}
            />
          </Box>
        )}

        {/* CUSTOMISE TAB (AI Generator) - HEADREST ONLY */}
        {activeTab === "customise" && showCustomiseTab && (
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
        )}
      </Box>

      {/* FOOTER: Summary & Navigation */}
      <Box
        sx={{
          p: 2,
          borderTop: 1,
          borderColor: "divider",
          bgcolor: "background.default",
        }}
      >
        {/* Summary & Price */}
        <Box sx={{ mb: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
          {/* Price Row */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              pb: 1.5,
              borderBottom: "1px dashed",
              borderColor: "divider",
            }}
          >
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              TOTAL PRICE
            </Typography>
            <Typography variant="h6" fontWeight={800} color="primary.main">
              ${totalPrice?.toLocaleString()}
            </Typography>
          </Box>

          {/* Part Detail Row */}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="body2" color="text.secondary">
              {seatParts.find((p) => p.id === activePart)?.label}
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box
                sx={{
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  bgcolor: partColors[activePart],
                  border: 1,
                  borderColor: "divider",
                }}
              />
              <Typography variant="body2" fontWeight={600}>
                {activePart === "thread"
                  ? threadColors.find((t) => t.color === partColors.thread)?.name || "Custom"
                  : leatherMaterials.find((m) => m.color === partColors[activePart])?.name ||
                    "Custom/AI"}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Action Button */}
        <Button
          variant="contained"
          fullWidth
          size="large"
          endIcon={
            getNextButtonLabel().includes("Review") ? <ShoppingCartIcon /> : <NavigateNextIcon />
          }
          onClick={handleNextStep}
          sx={{
            py: 1.5,
            borderRadius: 2,
            textTransform: "none",
            fontSize: 16,
            fontWeight: 600,
            boxShadow: theme.shadows[4],
          }}
        >
          {getNextButtonLabel()}
        </Button>
      </Box>

      {/* Copy to All Seats Dialog */}
      <CopyDialog open={copyDialogOpen} onClose={handleCopyConfirm} designTab={designTab} />

      {/* Member Lock Dialog */}
      <MemberLockDialog open={memberLockOpen} onClose={() => setMemberLockOpen(false)} />

      {/* Snackbar for feedback */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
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
