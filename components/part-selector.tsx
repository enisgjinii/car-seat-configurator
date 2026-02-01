"use client"

import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"
import CheckIcon from "@mui/icons-material/Check"
import CollectionsIcon from "@mui/icons-material/Collections"
import ContentCopyIcon from "@mui/icons-material/ContentCopy"
import DeleteIcon from "@mui/icons-material/Delete"
import DownloadIcon from "@mui/icons-material/Download"
import FolderOpenIcon from "@mui/icons-material/FolderOpen"
import LockIcon from "@mui/icons-material/Lock"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera"
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart"
import UndoIcon from "@mui/icons-material/Undo"
import WeekendIcon from "@mui/icons-material/Weekend"
import AirlineSeatReclineExtraIcon from "@mui/icons-material/AirlineSeatReclineExtra"
import ChairIcon from "@mui/icons-material/Chair"
import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Skeleton,
  Snackbar,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import { useState } from "react"

import { GalleryModal } from "./gallery-modal"
import type { SeatPart } from "./seat-configurator"

type SeatSelection = "driver_only" | "driver_passenger" | "full_5" | "full_7"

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

// Leather material options with integrated colors and pricing
const leatherMaterials = [
  {
    id: "white-leather",
    color: "#ffffff",
    name: "White Leather",
    material: "Premium Leather",
    price: 0,
  },
  {
    id: "cream-leather",
    color: "#f5f5dc",
    name: "Cream Leather",
    material: "Premium Leather",
    price: 0,
  },
  {
    id: "beige-leather",
    color: "#d4c4a8",
    name: "Beige Leather",
    material: "Premium Leather",
    price: 0,
  },
  {
    id: "lightgray-leather",
    color: "#c0c0c0",
    name: "Light Gray Leather",
    material: "Premium Leather",
    price: 0,
  },
  {
    id: "gray-leather",
    color: "#808080",
    name: "Gray Leather",
    material: "Premium Leather",
    price: 0,
  },
  {
    id: "charcoal-leather",
    color: "#36454f",
    name: "Charcoal Leather",
    material: "Premium Leather",
    price: 25,
  },
  {
    id: "black-leather",
    color: "#1a1a1a",
    name: "Black Leather",
    material: "Premium Leather",
    price: 0,
  },
  {
    id: "brown-leather",
    color: "#8b4513",
    name: "Brown Leather",
    material: "Premium Leather",
    price: 25,
  },
  {
    id: "tan-leather",
    color: "#d2b48c",
    name: "Tan Leather",
    material: "Premium Leather",
    price: 15,
  },
  {
    id: "burgundy-leather",
    color: "#800020",
    name: "Burgundy Leather",
    material: "Premium Leather",
    price: 50,
  },
  {
    id: "red-leather",
    color: "#8b0000",
    name: "Red Leather",
    material: "Premium Leather",
    price: 50,
  },
  {
    id: "navy-leather",
    color: "#1e3a5f",
    name: "Navy Blue Leather",
    material: "Premium Leather",
    price: 35,
  },
  {
    id: "orange-leather",
    color: "#ff8c00",
    name: "Orange Leather",
    material: "Premium Leather",
    price: 75,
  },
  {
    id: "green-leather",
    color: "#2e8b57",
    name: "Forest Green Leather",
    material: "Premium Leather",
    price: 50,
  },
  {
    id: "teal-leather",
    color: "#008080",
    name: "Teal Leather",
    material: "Premium Leather",
    price: 50,
  },
  {
    id: "indigo-leather",
    color: "#4b0082",
    name: "Indigo Leather",
    material: "Premium Leather",
    price: 75,
  },
]

// Thread color options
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

// Seat part configuration with icons
const seatParts: { id: SeatPart; label: string; icon: React.ReactNode }[] = [
  { id: "center", label: "Center", icon: <WeekendIcon /> },
  { id: "side", label: "Sides", icon: <AirlineSeatReclineExtraIcon /> },
  { id: "thread", label: "Thread", icon: <AutoAwesomeIcon /> },
  { id: "head", label: "Headrest", icon: <ChairIcon /> },
]

// Design templates with pricing
const designTemplates = [
  {
    id: "angel1",
    name: "Angel Wings 1",
    collection: "Angel Wings Collection",
    locked: false,
    price: 100,
  },
  {
    id: "angel2",
    name: "Angel Wings 2",
    collection: "Angel Wings Collection",
    locked: false,
    price: 100,
  },
  {
    id: "angel3",
    name: "Angel Wings 3",
    collection: "Angel Wings Collection",
    locked: true,
    price: 150,
  },
  {
    id: "original1",
    name: "Original 1",
    collection: "Original Car-like Series",
    locked: false,
    price: 75,
  },
  {
    id: "original2",
    name: "Original 2",
    collection: "Original Car-like Series",
    locked: false,
    price: 75,
  },
  {
    id: "lingdu1",
    name: "Ling du 1",
    collection: "Ling du Awakening Series",
    locked: true,
    price: 200,
  },
  {
    id: "lingdu2",
    name: "Ling du 2",
    collection: "Ling du Awakening Series",
    locked: true,
    price: 200,
  },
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
  const isMobile = useMediaQuery(theme.breakpoints.down("md"))

  const [activeTab, setActiveTab] = useState<SidebarTab>("material")
  const [prompt, setPrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedImage, setGeneratedImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selectedMaterial, setSelectedMaterial] = useState<string | null>(null)

  // Track applied materials to prevent price inflation
  const [appliedMaterials, setAppliedMaterials] = useState<AppliedMaterials>({
    center: null,
    side: null,
    thread: null,
    head: null,
  })

  // AI Customisation State (Headrest only)
  type UploadMode = "upload" | "gallery" | "ai"
  const [uploadMode, setUploadMode] = useState<UploadMode>("gallery")
  const [uploadedPhotos, setUploadedPhotos] = useState<File[]>([])
  const [generatedResults, setGeneratedResults] = useState<string[]>([])
  const [selectedResult, setSelectedResult] = useState<string | null>(null)
  const [designHistory, setDesignHistory] = useState<string[]>([])
  const [hasGeneratedAI, setHasGeneratedAI] = useState(false)
  const [galleryOpen, setGalleryOpen] = useState(false)

  // Overview/Checkout Dialog
  const [showOverview, setShowOverview] = useState(false)
  const [seatPreviewImages, setSeatPreviewImages] = useState<string[]>([])
  const [isCapturingScreenshots, setIsCapturingScreenshots] = useState(false)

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

  const handleGenerate = async () => {
    if (!prompt) return
    setIsGenerating(true)
    setError(null)
    setGeneratedImage(null)
    setGeneratedResults([])

    try {
      const res = await fetch("/api/generate-texture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate image")
      }

      // Mock multi-result: duplicate the image 4 times with different seeds
      const mockResults = [
        data.image,
        data.image.replace("seed=", "seed=alt1_"),
        data.image.replace("seed=", "seed=alt2_"),
        data.image.replace("seed=", "seed=alt3_"),
      ]
      setGeneratedResults(mockResults)
      setGeneratedImage(data.image)

      // Apply fixed pricing on FIRST generation only
      if (!hasGeneratedAI && onPriceUpdate) {
        onPriceUpdate(50) // Fixed $50 increase
        setHasGeneratedAI(true)
        setSnackbar({
          open: true,
          message: "AI Design fee ($50) added to your total",
          severity: "info",
        })
      }
    } catch (error_: unknown) {
      setError(error_ instanceof Error ? error_.message : "An unknown error occurred")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleApply = () => {
    if (generatedImage) {
      // For headrest AI, we apply to the headrest part
      onColorChange("head", generatedImage)
      setSnackbar({ open: true, message: "AI design applied to headrest!", severity: "success" })
    }
  }

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement("a")
      link.href = generatedImage
      link.download = `ai-texture-${Date.now()}.png`
      document.body.append(link)
      link.click()
      link.remove()
    }
  }

  const handleDelete = () => {
    setGeneratedImage(null)
    setPrompt("")
  }

  const handleMaterialSelect = (materialId: string, color: string, price?: number) => {
    // Check if this material is already applied to this part
    const currentApplied = appliedMaterials[activePart]
    const effectivePrice = price || 0

    // If same material already applied, do nothing (prevent price inflation)
    if (currentApplied && currentApplied.id === materialId) {
      return
    }

    // Calculate price delta: new price minus previously applied price (if any)
    const previousPrice = currentApplied?.price || 0
    const priceDelta = effectivePrice - previousPrice

    setSelectedMaterial(materialId)

    // In full set mode, apply to all seats automatically
    if (isFullSetMode) {
      if (activePart === "thread") {
        onColorChange("thread", color)
        // Update applied materials for thread only
        setAppliedMaterials((prev) => ({
          ...prev,
          thread: { id: materialId, price: effectivePrice },
        }))
      } else {
        // Apply to center, side, and head if full set
        onColorChange("center", color)
        onColorChange("side", color)
        onColorChange("head", color)
        // Update applied materials for all parts
        setAppliedMaterials((prev) => ({
          ...prev,
          center: { id: materialId, price: effectivePrice },
          side: { id: materialId, price: effectivePrice },
          head: { id: materialId, price: effectivePrice },
        }))
      }
      if (priceDelta !== 0 && onPriceUpdate) {
        onPriceUpdate(priceDelta)
      }
      setSnackbar({ open: true, message: "Applied to all seats", severity: "success" })
    } else if (seatSelection === "driver_only") {
      // Only driver seat
      onColorChange(activePart, color)
      // Update applied material for this part
      setAppliedMaterials((prev) => ({
        ...prev,
        [activePart]: { id: materialId, price: effectivePrice },
      }))
      if (priceDelta !== 0 && onPriceUpdate) {
        onPriceUpdate(priceDelta)
      }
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
        const centerPrev = appliedMaterials.center?.price || 0
        const sidePrev = appliedMaterials.side?.price || 0
        const priceDelta = price * 2 - centerPrev - sidePrev

        onColorChange("center", color)
        onColorChange("side", color)

        // Update applied materials
        setAppliedMaterials((prev) => ({
          ...prev,
          center: { id: materialId, price },
          side: { id: materialId, price },
        }))

        if (priceDelta !== 0 && onPriceUpdate) {
          onPriceUpdate(priceDelta)
        }

        setSnackbar({ open: true, message: "Applied to all selected seats!", severity: "success" })
      } else {
        // Calculate price delta for single part
        const prevPrice = appliedMaterials[part]?.price || 0
        const priceDelta = price - prevPrice

        onColorChange(part, color)

        // Update applied material for this part only
        setAppliedMaterials((prev) => ({
          ...prev,
          [part]: { id: materialId, price },
        }))

        if (priceDelta !== 0 && onPriceUpdate) {
          onPriceUpdate(priceDelta)
        }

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
      // Last step - capture screenshots then show overview
      setIsCapturingScreenshots(true)
      setSnackbar({
        open: true,
        message: "Capturing preview images...",
        severity: "info",
      })
      
      try {
        if (onCaptureScreenshots) {
          const screenshots = await onCaptureScreenshots()
          setSeatPreviewImages(screenshots)
        }
      } catch (error) {
        console.error('Error capturing screenshots:', error)
      } finally {
        setIsCapturingScreenshots(false)
        setShowOverview(true)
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
  const currentMaterials = isThreadSelected ? threadColors : leatherMaterials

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
      {/* Part Selector Icons - Visual representation of seat parts */}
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
                {isFullSetMode
                  ? "🔗 Full Set Mode: Changes apply to all seats"
                  : seatSelection === "driver_only"
                    ? "🎯 Driver Only: Changes apply to driver seat"
                    : "👥 Front Seats: You'll be asked to copy to all"}
              </Typography>
            </Box>

            {/* Material/Color Grid - Click to apply instantly */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "repeat(3, 1fr)",
                  sm: "repeat(3, 1fr)",
                  md: "repeat(2, 1fr)",
                },
                gap: 1.5,
              }}
            >
              {currentMaterials.map((material) => {
                const isSelected =
                  selectedMaterial === material.id || partColors[activePart] === material.color

                return (
                  <Card
                    key={material.id}
                    variant="outlined"
                    onClick={() =>
                      handleMaterialSelect(material.id, material.color, material.price)
                    }
                    sx={{
                      cursor: "pointer",
                      borderColor: isSelected ? "primary.main" : "divider",
                      borderWidth: isSelected ? 2 : 1,
                      transition: "all 0.2s",
                      "&:hover": {
                        borderColor: "primary.light",
                        transform: "scale(1.02)",
                      },
                    }}
                  >
                    <Box sx={{ p: 1 }}>
                      {/* Color swatch */}
                      <Box
                        sx={{
                          width: "100%",
                          aspectRatio: "1/1",
                          bgcolor: material.color,
                          borderRadius: 1,
                          mb: 1,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          border: 1,
                          borderColor: "divider",
                        }}
                      >
                        {isSelected && (
                          <CheckIcon
                            sx={{
                              fontSize: 28,
                              color:
                                material.color === "#1a1a1a" ||
                                material.color === "#36454f" ||
                                material.color === "#800020" ||
                                material.color === "#8b0000" ||
                                material.color === "#1e3a5f" ||
                                material.color === "#4b0082" ||
                                material.color === "#6f4e37" ||
                                material.color === "#8b4513"
                                  ? "white"
                                  : "black",
                            }}
                          />
                        )}
                      </Box>
                      {/* Material name */}
                      <Typography
                        variant="caption"
                        sx={{
                          display: "block",
                          textAlign: "center",
                          fontWeight: isSelected ? 600 : 400,
                          fontSize: { xs: 9, md: 11 },
                          color: isSelected ? "primary.main" : "text.primary",
                        }}
                      >
                        {material.name}
                      </Typography>
                      {/* Price badge */}
                      {material.price > 0 && (
                        <Typography
                          variant="caption"
                          sx={{
                            display: "block",
                            textAlign: "center",
                            fontSize: { xs: 8, md: 10 },
                            color: "text.secondary",
                          }}
                        >
                          +${material.price}
                        </Typography>
                      )}
                    </Box>
                  </Card>
                )
              })}
            </Box>
          </Box>
        )}

        {/* CUSTOMISE TAB (AI Generator) - HEADREST ONLY */}
        {activeTab === "customise" && showCustomiseTab && (
          <Box
            sx={{
              p: { xs: 1.5, md: 2 },
              display: "flex",
              flexDirection: "column",
              gap: { xs: 1.5, md: 2 },
              overflow: "auto",
              flex: 1,
            }}
          >
            {/* Header with explanation */}
            <Box sx={{ mb: 1 }}>
              <Typography
                variant="subtitle2"
                fontWeight={600}
                sx={{ fontSize: { xs: 13, md: 14 } }}
              >
                Headrest Patch Customization
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Customize the embroidered patch area on your headrest
              </Typography>
            </Box>

            {/* Three distinct options as buttons */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Button
                variant={uploadMode === "upload" ? "contained" : "outlined"}
                onClick={() => setUploadMode("upload")}
                startIcon={<PhotoCameraIcon />}
                sx={{
                  py: 1.5,
                  justifyContent: "flex-start",
                  textTransform: "none",
                  borderRadius: 2,
                }}
              >
                <Box sx={{ textAlign: "left" }}>
                  <Typography variant="body2" fontWeight={600}>
                    Upload Logo
                  </Typography>
                  <Typography
                    variant="caption"
                    color={uploadMode === "upload" ? "inherit" : "text.secondary"}
                  >
                    Upload your own image or logo
                  </Typography>
                </Box>
              </Button>

              <Button
                variant={uploadMode === "gallery" ? "contained" : "outlined"}
                onClick={() => setUploadMode("gallery")}
                startIcon={<CollectionsIcon />}
                sx={{
                  py: 1.5,
                  justifyContent: "flex-start",
                  textTransform: "none",
                  borderRadius: 2,
                }}
              >
                <Box sx={{ textAlign: "left" }}>
                  <Typography variant="body2" fontWeight={600}>
                    Gallery
                  </Typography>
                  <Typography
                    variant="caption"
                    color={uploadMode === "gallery" ? "inherit" : "text.secondary"}
                  >
                    Choose from pre-set patches & logos
                  </Typography>
                </Box>
              </Button>

              <Button
                variant={uploadMode === "ai" ? "contained" : "outlined"}
                onClick={() => setUploadMode("ai")}
                startIcon={<AutoAwesomeIcon />}
                sx={{
                  py: 1.5,
                  justifyContent: "flex-start",
                  textTransform: "none",
                  borderRadius: 2,
                }}
              >
                <Box sx={{ textAlign: "left" }}>
                  <Typography variant="body2" fontWeight={600}>
                    AI Generate
                  </Typography>
                  <Typography
                    variant="caption"
                    color={uploadMode === "ai" ? "inherit" : "text.secondary"}
                  >
                    Create a custom patch with AI (+$50)
                  </Typography>
                </Box>
              </Button>
            </Box>

            {/* Upload Logo Section */}
            {uploadMode === "upload" && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 1 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={500}>
                  UPLOAD YOUR LOGO OR IMAGE
                </Typography>
                <Button
                  variant="outlined"
                  component="label"
                  size="large"
                  startIcon={<PhotoCameraIcon />}
                  sx={{ textTransform: "none", borderRadius: 2, py: 2 }}
                >
                  Choose Image File
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0]
                        setUploadedPhotos([file])
                        // Create preview and apply
                        const url = URL.createObjectURL(file)
                        onColorChange("head", url)
                        setSnackbar({
                          open: true,
                          message: "Logo uploaded to headrest patch!",
                          severity: "success",
                        })
                      }
                    }}
                  />
                </Button>
                {uploadedPhotos.length > 0 && (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: 2,
                        overflow: "hidden",
                        border: 2,
                        borderColor: "primary.main",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={URL.createObjectURL(uploadedPhotos[0])}
                        alt="Uploaded logo"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" fontWeight={500}>
                        {uploadedPhotos[0].name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Applied to headrest patch
                      </Typography>
                    </Box>
                    <IconButton size="small" onClick={() => setUploadedPhotos([])} color="error">
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                )}
              </Box>
            )}

            {/* Gallery Section */}
            {uploadMode === "gallery" && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 1.5,
                  alignItems: "center",
                  py: 2,
                  mt: 1,
                }}
              >
                <CollectionsIcon sx={{ fontSize: 48, color: "primary.main" }} />
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Browse the MySeat Gallery for pre-designed patches and logos
                </Typography>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => setGalleryOpen(true)}
                  sx={{ textTransform: "none", borderRadius: 2, px: 4 }}
                >
                  Open Gallery
                </Button>
              </Box>
            )}

            {/* AI Generate Section */}
            {uploadMode === "ai" && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 1 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={500}>
                  DESCRIBE YOUR PATCH DESIGN
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={isMobile ? 2 : 3}
                  placeholder="E.g., A minimalist lion head logo, metallic silver with black outline..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={isGenerating}
                  sx={{
                    "& .MuiOutlinedInput-root": { fontSize: { xs: 12, md: 13 } },
                    bgcolor: "background.default",
                  }}
                />

                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleGenerate}
                  disabled={!prompt || isGenerating}
                  startIcon={
                    isGenerating ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <AutoAwesomeIcon />
                    )
                  }
                  sx={{
                    py: 1.5,
                    borderRadius: 2,
                    textTransform: "none",
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  {isGenerating ? "Generating..." : "Generate Patch Design"}
                </Button>

                {/* Loading Skeleton */}
                {isGenerating && (
                  <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
                    {[1, 2, 3, 4].map((i) => (
                      <Skeleton
                        key={i}
                        variant="rectangular"
                        height={80}
                        sx={{ borderRadius: 2 }}
                      />
                    ))}
                  </Box>
                )}

                {/* Error Display */}
                {error && (
                  <Typography variant="caption" color="error" sx={{ textAlign: "center" }}>
                    {error}
                  </Typography>
                )}

                {/* Generated Results Grid */}
                {generatedResults.length > 0 && (
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                    <Typography variant="caption" fontWeight={600} color="text.secondary">
                      SELECT A DESIGN
                    </Typography>
                    <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
                      {generatedResults.map((result, i) => (
                        <Card
                          key={i}
                          variant="outlined"
                          onClick={() => setSelectedResult(result)}
                          sx={{
                            cursor: "pointer",
                            border: selectedResult === result ? 2 : 1,
                            borderColor: selectedResult === result ? "primary.main" : "divider",
                            borderRadius: 2,
                            overflow: "hidden",
                            position: "relative",
                            aspectRatio: "1/1",
                            transition: "all 0.2s",
                            "&:hover": { borderColor: "primary.light" },
                          }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={result}
                            alt={`Option ${i + 1}`}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                          {selectedResult === result && (
                            <Box
                              sx={{
                                position: "absolute",
                                top: 4,
                                right: 4,
                                bgcolor: "primary.main",
                                borderRadius: "50%",
                                width: 24,
                                height: 24,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <CheckIcon sx={{ fontSize: 16, color: "white" }} />
                            </Box>
                          )}
                        </Card>
                      ))}
                    </Box>

                    {/* Apply & Undo Buttons */}
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Button
                        variant="contained"
                        fullWidth
                        onClick={() => {
                          if (selectedResult) {
                            setDesignHistory((prev) => [...prev, selectedResult])
                            onColorChange("head", selectedResult)
                            setSnackbar({
                              open: true,
                              message: "Design applied to headrest!",
                              severity: "success",
                            })
                          }
                        }}
                        disabled={!selectedResult}
                        startIcon={<CheckIcon />}
                        sx={{ textTransform: "none", borderRadius: 2 }}
                      >
                        Apply Design
                      </Button>
                      {designHistory.length > 0 && (
                        <Button
                          variant="outlined"
                          onClick={() => {
                            const prev = designHistory.at(-2)
                            if (prev) {
                              onColorChange("head", prev)
                              setDesignHistory((h) => h.slice(0, -1))
                              setSnackbar({
                                open: true,
                                message: "Reverted to previous design",
                                severity: "info",
                              })
                            }
                          }}
                          startIcon={<UndoIcon />}
                          sx={{ textTransform: "none", borderRadius: 2, minWidth: "auto", px: 2 }}
                        >
                          Undo
                        </Button>
                      )}
                    </Box>
                  </Box>
                )}
              </Box>
            )}
          </Box>
        )}
      </Box>

      {/* Bottom Action Button - Fixed position for visibility */}
      <Box
        sx={{
          p: { xs: 1.5, md: 2 },
          borderTop: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
          position: "sticky",
          bottom: 0,
        }}
      >
        <Button
          variant="contained"
          fullWidth
          endIcon={<NavigateNextIcon />}
          onClick={handleNextStep}
          sx={{
            textTransform: "none",
            py: { xs: 1.5, md: 1.75 },
            borderRadius: 3,
            fontWeight: 700,
            fontSize: { xs: 14, md: 16 },
            boxShadow: "0 4px 14px rgba(25, 118, 210, 0.3)",
            "&:hover": {
              boxShadow: "0 6px 20px rgba(25, 118, 210, 0.4)",
              transform: "translateY(-1px)",
            },
          }}
        >
          {getNextButtonLabel()}
        </Button>
      </Box>

      {/* Overview/Summary Dialog (Pre-Checkout) */}
      <Dialog
        open={showOverview}
        onClose={() => setShowOverview(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h5" fontWeight={700}>
            Review Your Configuration
          </Typography>
        </DialogTitle>
        <DialogContent>
          {/* Vehicle Info */}
          {vehicleInfo && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Vehicle
              </Typography>
              <Typography variant="h6" fontWeight={600}>
                {vehicleInfo.brand} {vehicleInfo.model} {vehicleInfo.year}
              </Typography>
            </Box>
          )}

          {/* 3D Preview Images - Multiple Angles */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Preview from Different Angles
            </Typography>
            {seatPreviewImages.length > 0 ? (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                  gap: 1.5,
                  mb: 2,
                }}
              >
                {seatPreviewImages.slice(0, 5).map((img, index) => (
                  <Box
                    key={index}
                    sx={{
                      position: "relative",
                      aspectRatio: "4/3",
                      borderRadius: 2,
                      overflow: "hidden",
                      border: 1,
                      borderColor: "divider",
                      bgcolor: "grey.100",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img}
                      alt={`Seat preview ${index + 1}`}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                    <Typography
                      variant="caption"
                      sx={{
                        position: "absolute",
                        bottom: 4,
                        left: 4,
                        bgcolor: "rgba(0,0,0,0.6)",
                        color: "white",
                        px: 0.75,
                        py: 0.25,
                        borderRadius: 0.5,
                        fontSize: 9,
                      }}
                    >
                      {["Front", "Right", "Left", "Top", "3/4"][index]}
                    </Typography>
                  </Box>
                ))}
              </Box>
            ) : (
              <Box
                sx={{
                  width: "100%",
                  height: 200,
                  bgcolor: "grey.100",
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 2,
                  border: 1,
                  borderColor: "divider",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Loading preview...
                </Typography>
              </Box>
            )}
          </Box>

          {/* Configuration Summary */}
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Selected Configuration
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mb: 3 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography variant="body2">Center Material</Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    bgcolor: partColors.center,
                    border: 1,
                    borderColor: "divider",
                  }}
                />
                <Typography variant="body2" fontWeight={500}>
                  {leatherMaterials.find((m) => m.color === partColors.center)?.name || "Custom"}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography variant="body2">Side Material</Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    bgcolor: partColors.side,
                    border: 1,
                    borderColor: "divider",
                  }}
                />
                <Typography variant="body2" fontWeight={500}>
                  {leatherMaterials.find((m) => m.color === partColors.side)?.name || "Custom"}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography variant="body2">Thread Color</Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    borderRadius: 1,
                    bgcolor: partColors.thread,
                    border: 1,
                    borderColor: "divider",
                  }}
                />
                <Typography variant="body2" fontWeight={500}>
                  {threadColors.find((t) => t.color === partColors.thread)?.name || "Custom"}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography variant="body2">Headrest</Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    bgcolor: partColors.head,
                    border: 1,
                    borderColor: "divider",
                  }}
                />
                <Typography variant="body2" fontWeight={500}>
                  {leatherMaterials.find((m) => m.color === partColors.head)?.name || "Custom/AI"}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Total Price */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              p: 2,
              bgcolor: "primary.light",
              borderRadius: 2,
            }}
          >
            <Typography variant="subtitle1" fontWeight={600}>
              Total Price
            </Typography>
            <Typography variant="h5" fontWeight={700} color="primary.main">
              ${totalPrice}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 1 }}>
          <Button
            onClick={() => setShowOverview(false)}
            color="inherit"
            sx={{ textTransform: "none" }}
          >
            Back to Editor
          </Button>
          <Button
            variant="contained"
            size="large"
            startIcon={<ShoppingCartIcon />}
            onClick={() => {
              // Navigate to checkout
              globalThis.open("https://myseat.com/checkout", "_blank", "noopener,noreferrer")
            }}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              px: 4,
              fontWeight: 700,
            }}
          >
            Proceed to Checkout
          </Button>
        </DialogActions>
      </Dialog>

      {/* Copy to All Seats Dialog */}
      <Dialog
        open={copyDialogOpen}
        onClose={() => setCopyDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <ContentCopyIcon color="primary" />
            <Typography variant="h6">Copy to all seats?</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            You are editing the <strong>{designTab}</strong> seat. Would you like to apply this
            color to all seats?
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => handleCopyConfirm(false)} color="inherit">
            This Seat Only
          </Button>
          <Button onClick={() => handleCopyConfirm(true)} variant="contained">
            Copy to All
          </Button>
        </DialogActions>
      </Dialog>

      {/* Member Lock Dialog */}
      <Dialog
        open={memberLockOpen}
        onClose={() => setMemberLockOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <LockIcon color="warning" />
            <Typography variant="h6">Members Only</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            This feature requires a membership. Upgrade to unlock premium designs and individual
            seat customization.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setMemberLockOpen(false)} color="inherit">
            Close
          </Button>
          <Button variant="contained" color="primary">
            Upgrade Now
          </Button>
        </DialogActions>
      </Dialog>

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

      {/* Gallery Modal */}
      <GalleryModal
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        onSelect={(designUrl) => {
          setGeneratedResults([designUrl])
          setSelectedResult(designUrl)
          setSnackbar({ open: true, message: "Design selected from gallery!", severity: "success" })
        }}
      />
    </Box>
  )
}
