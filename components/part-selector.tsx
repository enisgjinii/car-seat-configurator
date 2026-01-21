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
import PersonIcon from "@mui/icons-material/Person"
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera"
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart"
import UndoIcon from "@mui/icons-material/Undo"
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

interface PartSelectorProps {
  activePart: SeatPart
  setActivePart: (part: SeatPart) => void
  partColors: {
    center: string
    side: string
    thread: string
    head: string
    ai: string
  }
  onColorChange: (part: SeatPart, color: string) => void
  designTab?: string // "all", "drivers", "passenger", "rear"
  onPriceUpdate?: (additionalPrice: number) => void
  isMember?: boolean
}

// Leather color options for Middle/Side with pricing
const leatherColors = [
  { id: "white", color: "#ffffff", name: "White", price: 0 },
  { id: "cream", color: "#f5f5dc", name: "Cream", price: 0 },
  { id: "beige", color: "#d4c4a8", name: "Beige", price: 0 },
  { id: "lightgray", color: "#c0c0c0", name: "Light Gray", price: 0 },
  { id: "gray", color: "#808080", name: "Gray", price: 0 },
  { id: "charcoal", color: "#36454f", name: "Charcoal", price: 25 },
  { id: "black", color: "#1a1a1a", name: "Black", price: 0 },
  { id: "brown", color: "#8b4513", name: "Brown", price: 25 },
  { id: "tan", color: "#d2b48c", name: "Tan", price: 15 },
  { id: "burgundy", color: "#800020", name: "Burgundy", price: 50 },
  { id: "red", color: "#8b0000", name: "Red", price: 50 },
  { id: "blue", color: "#1e3a5f", name: "Navy Blue", price: 35 },
  { id: "orange", color: "#ff8c00", name: "Orange", price: 75 },
  { id: "green", color: "#2e8b57", name: "Forest Green", price: 50 },
  { id: "teal", color: "#008080", name: "Teal", price: 50 },
  { id: "purple", color: "#4b0082", name: "Indigo", price: 75 },
]

// Thread color options
const threadColors = [
  { id: "white", color: "#ffffff", name: "White", price: 0 },
  { id: "ivory", color: "#fffff0", name: "Ivory", price: 0 },
  { id: "black", color: "#1a1a1a", name: "Black", price: 0 },
  { id: "red", color: "#ff0000", name: "Red", price: 15 },
  { id: "lightblue", color: "#87ceeb", name: "Light Blue", price: 15 },
  { id: "tan", color: "#d2b48c", name: "Tan", price: 10 },
  { id: "brown", color: "#8b4513", name: "Brown", price: 10 },
  { id: "coffee", color: "#6f4e37", name: "Coffee", price: 10 },
]

// Part selectors for Colour Swatch tab
const colourSwatchParts = [
  { id: "center" as SeatPart, label: "Middle", icon: <PersonIcon /> },
  {
    id: "side" as SeatPart,
    label: "Side Part",
    icon: <PersonIcon sx={{ transform: "scaleX(-1)" }} />,
  },
  { id: "thread" as SeatPart, label: "Thread Part", icon: <AutoAwesomeIcon /> },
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

type SidebarTab = "material" | "colour" | "customise"

export function PartSelector({
  activePart,
  setActivePart,
  partColors,
  onColorChange,
  designTab = "all",
  onPriceUpdate,
  isMember = false,
}: PartSelectorProps) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down("md"))

  const [activeTab, setActiveTab] = useState<SidebarTab>("material")
  const [prompt, setPrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedImage, setGeneratedImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selectedDesign, setSelectedDesign] = useState<string | null>(null)

  // AI Customisation State
  type UploadMode = "photos" | "saved" | "gallery" | "prompt"
  const [uploadMode, setUploadMode] = useState<UploadMode>("prompt")
  const [uploadedPhotos, setUploadedPhotos] = useState<File[]>([])
  const [generatedResults, setGeneratedResults] = useState<string[]>([])
  const [selectedResult, setSelectedResult] = useState<string | null>(null)
  const [designHistory, setDesignHistory] = useState<string[]>([])
  const [hasGeneratedAI, setHasGeneratedAI] = useState(false)
  const [galleryOpen, setGalleryOpen] = useState(false)

  // Copy to All Dialog
  const [copyDialogOpen, setCopyDialogOpen] = useState(false)
  const [pendingColorChange, setPendingColorChange] = useState<{
    part: SeatPart
    color: string
  } | null>(null)

  // Snackbar for feedback
  const [snackbar, setSnackbar] = useState<{
    open: boolean
    message: string
    severity: "success" | "info" | "warning"
  }>({ open: false, message: "", severity: "info" })

  // Member Lock Dialog
  const [memberLockOpen, setMemberLockOpen] = useState(false)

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
      onColorChange("ai", generatedImage)
      setSnackbar({ open: true, message: "AI texture applied!", severity: "success" })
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

  const handleColorSelect = (part: SeatPart, color: string, price?: number) => {
    // If editing specific seat (not "all"), prompt to copy
    if (designTab === "all") {
      onColorChange(part, color)
      if (price && onPriceUpdate) {
        onPriceUpdate(price)
      }
      setSnackbar({ open: true, message: "Color applied to all seats", severity: "success" })
    } else {
      setPendingColorChange({ part, color })
      setCopyDialogOpen(true)
    }
  }

  const handleCopyConfirm = (copyToAll: boolean) => {
    if (pendingColorChange) {
      onColorChange(pendingColorChange.part, pendingColorChange.color)
      if (copyToAll) {
        setSnackbar({ open: true, message: "Color copied to all seats!", severity: "success" })
      } else {
        setSnackbar({
          open: true,
          message: `Color applied to ${designTab} seat only`,
          severity: "info",
        })
      }
    }
    setCopyDialogOpen(false)
    setPendingColorChange(null)
  }

  const handleDesignSelect = (design: (typeof designTemplates)[0]) => {
    if (design.locked && !isMember) {
      setMemberLockOpen(true)
      return
    }
    setSelectedDesign(design.id)
    if (onPriceUpdate) {
      onPriceUpdate(design.price)
    }
    setSnackbar({
      open: true,
      message: `${design.name} selected (+$${design.price})`,
      severity: "success",
    })
  }

  const handleNextTab = () => {
    if (activeTab === "material") {
      if (!selectedDesign) {
        setSnackbar({ open: true, message: "Please select a design first", severity: "warning" })
        return
      }
      const design = designTemplates.find((d) => d.id === selectedDesign)
      if (design?.locked && !isMember) {
        setMemberLockOpen(true)
        return
      }
      setActiveTab("colour")
    } else if (activeTab === "colour") {
      setActiveTab("customise")
    }
  }

  const getButtonLabel = (tab: SidebarTab) => {
    switch (tab) {
      case "material": {
        return "Save & Continue"
      }
      case "colour": {
        return "Next: Customise"
      }
      default: {
        return "Complete"
      }
    }
  }

  const isThreadSelected = activePart === "thread"
  const currentColors = isThreadSelected ? threadColors : leatherColors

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
      {/* Top Tabs - Responsive */}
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
            fontSize: { xs: 11, md: 13 },
            minHeight: { xs: 40, md: 48 },
            px: { xs: 1, md: 2 },
          },
        }}
      >
        <Tab label="Material" value="material" />
        <Tab label="Colour" value="colour" />
        <Tab label="Customise" value="customise" />
      </Tabs>

      {/* Tab Content */}
      <Box sx={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>
        {/* MATERIAL TAB */}
        {activeTab === "material" && (
          <Box sx={{ p: { xs: 1.5, md: 2 }, flex: 1 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={500}
              sx={{ mb: 2, display: "block", fontSize: { xs: 10, md: 12 } }}
            >
              SELECT DESIGN
            </Typography>

            {/* Group by collection */}
            {["Angel Wings Collection", "Original Car-like Series", "Ling du Awakening Series"].map(
              (collection) => (
                <Box key={collection} sx={{ mb: 2 }}>
                  <Typography
                    variant="caption"
                    fontWeight={600}
                    sx={{
                      mb: 1,
                      display: "block",
                      color: "text.secondary",
                      fontSize: { xs: 9, md: 11 },
                    }}
                  >
                    {collection}
                  </Typography>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "repeat(4, 1fr)", md: "repeat(3, 1fr)" },
                      gap: { xs: 0.5, md: 1 },
                    }}
                  >
                    {designTemplates
                      .filter((d) => d.collection === collection)
                      .map((design) => (
                        <Card
                          key={design.id}
                          variant="outlined"
                          onClick={() => handleDesignSelect(design)}
                          sx={{
                            position: "relative",
                            aspectRatio: "1/1",
                            cursor: design.locked && !isMember ? "not-allowed" : "pointer",
                            opacity: design.locked && !isMember ? 0.6 : 1,
                            borderColor: selectedDesign === design.id ? "primary.main" : "divider",
                            borderWidth: selectedDesign === design.id ? 2 : 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            bgcolor: "action.hover",
                            transition: "all 0.2s",
                            "&:hover": {
                              borderColor: design.locked && !isMember ? "divider" : "primary.light",
                              transform: design.locked && !isMember ? "none" : "scale(1.02)",
                            },
                          }}
                        >
                          {design.locked && !isMember && (
                            <LockIcon
                              sx={{ fontSize: { xs: 16, md: 20 }, color: "text.disabled" }}
                            />
                          )}
                          {(!design.locked || isMember) && selectedDesign === design.id && (
                            <CheckIcon
                              sx={{ fontSize: { xs: 16, md: 20 }, color: "primary.main" }}
                            />
                          )}
                          {/* Price Badge */}
                          <Typography
                            variant="caption"
                            sx={{
                              position: "absolute",
                              bottom: 2,
                              right: 2,
                              fontSize: { xs: 8, md: 10 },
                              bgcolor: "background.paper",
                              px: 0.5,
                              borderRadius: 0.5,
                              opacity: 0.8,
                            }}
                          >
                            +${design.price}
                          </Typography>
                        </Card>
                      ))}
                  </Box>
                </Box>
              )
            )}
          </Box>
        )}

        {/* COLOUR SWATCH TAB */}
        {activeTab === "colour" && (
          <Box sx={{ display: "flex", height: "100%", flexDirection: { xs: "column", md: "row" } }}>
            {/* Part Selectors - Horizontal on mobile, Vertical on desktop */}
            <Box
              sx={{
                width: { xs: "100%", md: 80 },
                // Borders removed as per user request
                display: "flex",
                flexDirection: { xs: "row", md: "column" },
                py: { xs: 1, md: 2 },
                px: { xs: 1, md: 0 },
                gap: { xs: 0.5, md: 1 },
                justifyContent: { xs: "space-around", md: "flex-start" },
              }}
            >
              {colourSwatchParts.map((part) => (
                <Box
                  key={part.id}
                  onClick={() => setActivePart(part.id)}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    py: 1,
                    px: 1,
                    cursor: "pointer",
                    my: 0.25,
                    mx: { xs: 0.5, md: 1 },
                    borderRadius: 2,
                    bgcolor: activePart === part.id ? "primary.light" : "transparent",
                    color: activePart === part.id ? "primary.main" : "text.secondary",
                    transition: "all 0.2s ease",
                    background: activePart === part.id ? "rgba(25, 118, 210, 0.08)" : "transparent",
                    "&:hover": {
                      bgcolor: activePart === part.id ? "rgba(25, 118, 210, 0.12)" : "action.hover",
                      transform: "translateY(-1px)",
                    },
                    minWidth: { xs: 64, md: "auto" },
                  }}
                >
                  <Box
                    sx={{
                      mb: 0.5,
                      "& svg": {
                        fontSize: { xs: 20, md: 24 },
                        filter:
                          activePart === part.id
                            ? "drop-shadow(0 2px 4px rgba(25,118,210,0.2))"
                            : "none",
                      },
                    }}
                  >
                    {part.icon}
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: { xs: 9, md: 10 },
                      textAlign: "center",
                      color: activePart === part.id ? "primary.main" : "text.secondary",
                      fontWeight: activePart === part.id ? 600 : 400,
                    }}
                  >
                    {part.label}
                  </Typography>
                </Box>
              ))}

              {/* Individual Selection (Locked - Members Only) */}
              <Box
                onClick={() => (isMember ? setActivePart("head") : setMemberLockOpen(true))}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  py: 1,
                  px: 1,
                  my: 0.25,
                  mx: { xs: 0.5, md: 1 },
                  opacity: isMember ? 1 : 0.6,
                  cursor: isMember ? "pointer" : "not-allowed",
                  mt: 1,
                  borderRadius: 2,
                  bgcolor: "transparent",
                  border: 1,
                  borderStyle: "dashed",
                  borderColor: "divider",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    bgcolor: isMember ? "rgba(25, 118, 210, 0.05)" : "transparent",
                    borderColor: isMember ? "primary.main" : "divider",
                  },
                  minWidth: { xs: 64, md: "auto" },
                }}
              >
                <LockIcon
                  sx={{
                    fontSize: { xs: 18, md: 20 },
                    color: isMember ? "primary.main" : "text.disabled",
                    mb: 0.25,
                  }}
                />
                <Typography
                  variant="caption"
                  sx={{
                    fontSize: { xs: 9, md: 10 },
                    textAlign: "center",
                    color: isMember ? "primary.main" : "text.disabled",
                    fontWeight: 500,
                  }}
                >
                  Individual
                </Typography>
              </Box>
            </Box>

            {/* Color Grid */}
            <Box sx={{ flex: 1, p: { xs: 1.5, md: 2 } }}>
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={500}
                sx={{ mb: 1.5, display: "block", fontSize: { xs: 10, md: 12 } }}
              >
                {isThreadSelected ? "SELECT THREAD" : "SELECT COLOR"}
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(6, 1fr)",
                    sm: "repeat(5, 1fr)",
                    md: "repeat(4, 1fr)",
                  },
                  gap: 1,
                }}
              >
                {currentColors.map((option) => (
                  <Tooltip
                    key={option.id}
                    title={`${option.name}${option.price > 0 ? " (+$" + option.price + ")" : ""}`}
                    arrow
                    placement="top"
                  >
                    <IconButton
                      onClick={() => handleColorSelect(activePart, option.color, option.price)}
                      sx={{
                        width: { xs: 36, md: 40 },
                        height: isThreadSelected ? { xs: 48, md: 56 } : { xs: 36, md: 40 },
                        bgcolor: option.color,
                        border: partColors[activePart] === option.color ? 2 : 1,
                        borderColor:
                          partColors[activePart] === option.color
                            ? "primary.main"
                            : "rgba(0,0,0,0.08)",
                        borderRadius: isThreadSelected ? 2 : "50%",
                        boxShadow:
                          partColors[activePart] === option.color
                            ? "0 4px 12px rgba(0,0,0,0.15)"
                            : "0 2px 4px rgba(0,0,0,0.05)",
                        transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                        transform:
                          partColors[activePart] === option.color ? "scale(1.1)" : "scale(1)",
                        "&:hover": {
                          transform: "scale(1.15)",
                          boxShadow: "0 4px 8px rgba(0,0,0,0.12)",
                          borderColor: "primary.light",
                          zIndex: 1,
                        },
                      }}
                    >
                      {partColors[activePart] === option.color && (
                        <CheckIcon
                          sx={{
                            fontSize: { xs: 18, md: 22 },
                            color:
                              option.color === "#1a1a1a" ||
                              option.color === "#36454f" ||
                              option.color === "#800020" ||
                              option.color === "#8b0000" ||
                              option.color === "#1e3a5f" ||
                              option.color === "#4b0082" ||
                              option.color === "#6f4e37" ||
                              option.color === "#8b4513"
                                ? "white"
                                : "black",
                            opacity: 0.9,
                          }}
                        />
                      )}
                    </IconButton>
                  </Tooltip>
                ))}
              </Box>

              {/* Individual Patch Selection (Members Only) */}
              {activePart === "head" && (
                <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: "divider" }}>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight={500}
                    sx={{ mb: 1.5, display: "block", fontSize: { xs: 10, md: 12 } }}
                  >
                    SELECT PATCH TO CUSTOMIZE
                  </Typography>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                    {[
                      { id: "left-bolster", label: "Left Bolster" },
                      { id: "right-bolster", label: "Right Bolster" },
                      { id: "center-cushion", label: "Center Cushion" },
                      { id: "headrest", label: "Headrest" },
                      { id: "back-panel", label: "Back Panel" },
                    ].map((patch) => (
                      <Box
                        key={patch.id}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          p: 1.5,
                          borderRadius: 2,
                          border: 1,
                          borderColor: "divider",
                          cursor: "pointer",
                          transition: "all 0.2s",
                          "&:hover": {
                            borderColor: "primary.main",
                            bgcolor: "action.hover",
                          },
                        }}
                        onClick={() => {
                          setSnackbar({
                            open: true,
                            message: `Selected ${patch.label} - Choose a color from the palette above`,
                            severity: "info",
                          })
                        }}
                      >
                        <Typography variant="body2" fontWeight={500}>
                          {patch.label}
                        </Typography>
                        <Box
                          sx={{
                            width: 24,
                            height: 24,
                            borderRadius: "50%",
                            bgcolor: partColors.center,
                            border: 1,
                            borderColor: "divider",
                          }}
                        />
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          </Box>
        )}

        {/* CUSTOMISE TAB (AI Generator) */}
        {activeTab === "customise" && (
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
            {/* Header */}
            <Typography variant="subtitle2" fontWeight={600} sx={{ fontSize: { xs: 13, md: 14 } }}>
              AI Design Studio
            </Typography>

            {/* Upload Mode Selector */}
            <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
              {[
                {
                  id: "photos" as UploadMode,
                  label: "Upload",
                  icon: <PhotoCameraIcon sx={{ fontSize: 16 }} />,
                },
                {
                  id: "saved" as UploadMode,
                  label: "Saved",
                  icon: <FolderOpenIcon sx={{ fontSize: 16 }} />,
                },
                {
                  id: "gallery" as UploadMode,
                  label: "Gallery",
                  icon: <CollectionsIcon sx={{ fontSize: 16 }} />,
                },
                {
                  id: "prompt" as UploadMode,
                  label: "AI Prompt",
                  icon: <AutoAwesomeIcon sx={{ fontSize: 16 }} />,
                },
              ].map((mode) => (
                <Button
                  key={mode.id}
                  variant={uploadMode === mode.id ? "contained" : "outlined"}
                  size="small"
                  startIcon={mode.icon}
                  onClick={() => setUploadMode(mode.id)}
                  sx={{
                    textTransform: "none",
                    borderRadius: 2,
                    fontSize: 11,
                    px: 1.5,
                    py: 0.5,
                    minWidth: "auto",
                  }}
                >
                  {mode.label}
                </Button>
              ))}
            </Box>

            {/* Photo Upload Section */}
            {uploadMode === "photos" && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Upload photos to combine with AI
                </Typography>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<PhotoCameraIcon />}
                  sx={{ textTransform: "none", borderRadius: 2 }}
                >
                  Choose Photos
                  <input
                    type="file"
                    hidden
                    multiple
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files) {
                        setUploadedPhotos([...e.target.files])
                      }
                    }}
                  />
                </Button>
                {uploadedPhotos.length > 0 && (
                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    {uploadedPhotos.map((file, i) => (
                      <Box
                        key={i}
                        sx={{
                          width: 50,
                          height: 50,
                          borderRadius: 1,
                          overflow: "hidden",
                          border: 1,
                          borderColor: "divider",
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Upload ${i + 1}`}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      </Box>
                    ))}
                    <IconButton size="small" onClick={() => setUploadedPhotos([])}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                )}
              </Box>
            )}

            {/* Saved Design Upload */}
            {uploadMode === "saved" && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Upload a previously saved design
                </Typography>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<FolderOpenIcon />}
                  sx={{ textTransform: "none", borderRadius: 2 }}
                >
                  Choose File
                  <input type="file" hidden accept=".json,image/*" />
                </Button>
              </Box>
            )}

            {/* Gallery Trigger */}
            {uploadMode === "gallery" && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                  alignItems: "center",
                  py: 2,
                }}
              >
                <CollectionsIcon sx={{ fontSize: 48, color: "text.secondary" }} />
                <Typography variant="body2" color="text.secondary">
                  Browse the MySeat Gallery
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => setGalleryOpen(true)}
                  sx={{ textTransform: "none", borderRadius: 2 }}
                >
                  Open Gallery
                </Button>
              </Box>
            )}

            {/* AI Prompt Section */}
            {uploadMode === "prompt" && (
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mb: 1, display: "block", fontSize: { xs: 10, md: 12 } }}
                >
                  Type what you&apos;d like to design
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={isMobile ? 2 : 3}
                  placeholder="E.g., Create an image with all three of my kids across the backrest..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={isGenerating}
                  sx={{
                    "& .MuiOutlinedInput-root": { fontSize: { xs: 12, md: 13 } },
                    bgcolor: "background.default",
                  }}
                />
              </Box>
            )}

            {/* Generate Button */}
            <Button
              variant="contained"
              fullWidth
              onClick={handleGenerate}
              disabled={!prompt || isGenerating}
              startIcon={
                isGenerating ? <CircularProgress size={16} color="inherit" /> : <AutoAwesomeIcon />
              }
              sx={{
                py: 1.5,
                borderRadius: 3,
                textTransform: "none",
                fontSize: 15,
                fontWeight: 600,
                boxShadow: 2,
              }}
            >
              {isGenerating ? "Generating..." : "Generate Designs"}
            </Button>

            {/* Loading Skeleton */}
            {isGenerating && (
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} variant="rectangular" height={100} sx={{ borderRadius: 2 }} />
                ))}
              </Box>
            )}

            {/* Error Display */}
            {error && (
              <Typography variant="caption" color="error" sx={{ textAlign: "center" }}>
                {error}
              </Typography>
            )}

            {/* Multi-Result Grid */}
            {generatedResults.length > 0 && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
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

                {/* Save & Undo Buttons */}
                <Box sx={{ display: "flex", gap: 1 }}>
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={() => {
                      if (selectedResult) {
                        setDesignHistory((prev) => [...prev, selectedResult])
                        onColorChange("ai", selectedResult)
                        setSnackbar({ open: true, message: "Design saved!", severity: "success" })
                      }
                    }}
                    disabled={!selectedResult}
                    startIcon={<CheckIcon />}
                    sx={{ textTransform: "none", borderRadius: 2 }}
                  >
                    Save Design
                  </Button>
                  {designHistory.length > 0 && (
                    <Button
                      variant="outlined"
                      onClick={() => {
                        const prev = designHistory.at(-2)
                        if (prev) {
                          onColorChange("ai", prev)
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

            {/* Legacy Single Image Preview (fallback) */}
            {generatedImage && generatedResults.length === 0 && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 1 }}>
                <Typography variant="caption" fontWeight={600} color="text.secondary">
                  PREVIEW
                </Typography>
                <Card
                  variant="outlined"
                  sx={{
                    position: "relative",
                    aspectRatio: "1/1",
                    overflow: "hidden",
                    maxHeight: { xs: 150, md: 200 },
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={generatedImage || ""}
                    alt="Generated Texture"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </Card>
                <Box sx={{ display: "flex", gap: 1 }}>
                  <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    fullWidth
                    onClick={handleApply}
                    startIcon={<CheckIcon />}
                    sx={{ textTransform: "none" }}
                  >
                    Apply
                  </Button>
                  <Tooltip title="Download">
                    <IconButton
                      size="small"
                      onClick={handleDownload}
                      sx={{ border: 1, borderColor: "divider" }}
                    >
                      <DownloadIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton
                      size="small"
                      onClick={handleDelete}
                      color="error"
                      sx={{ border: 1, borderColor: "divider" }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            )}

            {/* Proceed to Checkout Button */}
            <Button
              variant="outlined"
              fullWidth
              color="success"
              startIcon={<ShoppingCartIcon />}
              onClick={() => {
                // Navigate to checkout (mock for now)
                setSnackbar({ open: true, message: "Proceeding to checkout...", severity: "info" })
              }}
              sx={{
                mt: 2,
                py: 1.25,
                textTransform: "none",
                borderRadius: 3,
                fontWeight: 600,
              }}
            >
              Proceed to Checkout
            </Button>
          </Box>
        )}
      </Box>

      <Box sx={{ p: { xs: 1.5, md: 2 }, borderTop: 0 }}>
        <Button
          variant="contained"
          fullWidth
          endIcon={<NavigateNextIcon />}
          onClick={handleNextTab}
          disabled={activeTab === "customise"}
          sx={{
            textTransform: "none",
            py: { xs: 1.25, md: 1.5 },
            borderRadius: 3,
            fontWeight: 700,
            fontSize: 15,
            boxShadow: "0 4px 14px rgba(25, 118, 210, 0.3)",
            "&:hover": {
              boxShadow: "0 6px 20px rgba(25, 118, 210, 0.4)",
              transform: "translateY(-1px)",
            },
          }}
        >
          {getButtonLabel(activeTab)}
        </Button>
      </Box>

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
