"use client"

import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"
import CheckIcon from "@mui/icons-material/Check"
import DeleteIcon from "@mui/icons-material/Delete"
import DownloadIcon from "@mui/icons-material/Download"
import LockIcon from "@mui/icons-material/Lock"
import PersonIcon from "@mui/icons-material/Person"
import {
  Box,
  Button,
  Card,
  CircularProgress,
  IconButton,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material"
import { useState } from "react"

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
}

// Leather color options for Middle/Side
const leatherColors = [
  { id: "white", color: "#ffffff", name: "White" },
  { id: "cream", color: "#f5f5dc", name: "Cream" },
  { id: "beige", color: "#d4c4a8", name: "Beige" },
  { id: "lightgray", color: "#c0c0c0", name: "Light Gray" },
  { id: "gray", color: "#808080", name: "Gray" },
  { id: "charcoal", color: "#36454f", name: "Charcoal" },
  { id: "black", color: "#1a1a1a", name: "Black" },
  { id: "brown", color: "#8b4513", name: "Brown" },
  { id: "tan", color: "#d2b48c", name: "Tan" },
  { id: "burgundy", color: "#800020", name: "Burgundy" },
  { id: "red", color: "#8b0000", name: "Red" },
  { id: "blue", color: "#1e3a5f", name: "Navy Blue" },
  { id: "orange", color: "#ff8c00", name: "Orange" },
  { id: "green", color: "#2e8b57", name: "Forest Green" },
  { id: "teal", color: "#008080", name: "Teal" },
  { id: "purple", color: "#4b0082", name: "Indigo" },
]

// Thread color options
const threadColors = [
  { id: "white", color: "#ffffff", name: "White" },
  { id: "ivory", color: "#fffff0", name: "Ivory" },
  { id: "black", color: "#1a1a1a", name: "Black" },
  { id: "red", color: "#ff0000", name: "Red" },
  { id: "lightblue", color: "#87ceeb", name: "Light Blue" },
  { id: "tan", color: "#d2b48c", name: "Tan" },
  { id: "brown", color: "#8b4513", name: "Brown" },
  { id: "coffee", color: "#6f4e37", name: "Coffee" },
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

// Mock design templates for Material tab
const designTemplates = [
  { id: "angel1", name: "Angel Wings 1", collection: "Angel Wings Collection", locked: false },
  { id: "angel2", name: "Angel Wings 2", collection: "Angel Wings Collection", locked: false },
  { id: "angel3", name: "Angel Wings 3", collection: "Angel Wings Collection", locked: true },
  { id: "original1", name: "Original 1", collection: "Original Car-like Series", locked: false },
  { id: "original2", name: "Original 2", collection: "Original Car-like Series", locked: false },
  { id: "lingdu1", name: "Ling du 1", collection: "Ling du Awakening Series", locked: true },
  { id: "lingdu2", name: "Ling du 2", collection: "Ling du Awakening Series", locked: true },
]

type SidebarTab = "material" | "colour" | "customise"

export function PartSelector({
  activePart,
  setActivePart,
  partColors,
  onColorChange,
}: PartSelectorProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>("colour")
  const [prompt, setPrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedImage, setGeneratedImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selectedDesign, setSelectedDesign] = useState<string | null>(null)

  const handleGenerate = async () => {
    if (!prompt) return
    setIsGenerating(true)
    setError(null)
    setGeneratedImage(null)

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

      setGeneratedImage(data.image)
    } catch (error_: unknown) {
      setError(error_ instanceof Error ? error_.message : "An unknown error occurred")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleApply = () => {
    if (generatedImage) {
      onColorChange("ai", generatedImage)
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
      {/* Top Tabs */}
      <Tabs
        value={activeTab}
        onChange={(_, v) => setActiveTab(v)}
        variant="fullWidth"
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          minHeight: 48,
          "& .MuiTab-root": {
            textTransform: "none",
            fontWeight: 600,
            fontSize: 13,
            minHeight: 48,
          },
        }}
      >
        <Tab label="Material" value="material" />
        <Tab label="Colour Swatch" value="colour" />
        <Tab label="Customise" value="customise" />
      </Tabs>

      {/* Tab Content */}
      <Box sx={{ flex: 1, overflow: "auto" }}>
        {/* MATERIAL TAB */}
        {activeTab === "material" && (
          <Box sx={{ p: 2 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={500}
              sx={{ mb: 2, display: "block" }}
            >
              SELECT DESIGN
            </Typography>

            {/* Group by collection */}
            {["Angel Wings Collection", "Original Car-like Series", "Ling du Awakening Series"].map(
              (collection) => (
                <Box key={collection} sx={{ mb: 3 }}>
                  <Typography
                    variant="caption"
                    fontWeight={600}
                    sx={{ mb: 1, display: "block", color: "text.secondary" }}
                  >
                    {collection}
                  </Typography>
                  <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1 }}>
                    {designTemplates
                      .filter((d) => d.collection === collection)
                      .map((design) => (
                        <Card
                          key={design.id}
                          variant="outlined"
                          onClick={() => !design.locked && setSelectedDesign(design.id)}
                          sx={{
                            position: "relative",
                            aspectRatio: "1/1",
                            cursor: design.locked ? "not-allowed" : "pointer",
                            opacity: design.locked ? 0.6 : 1,
                            borderColor: selectedDesign === design.id ? "primary.main" : "divider",
                            borderWidth: selectedDesign === design.id ? 2 : 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            bgcolor: "action.hover",
                            "&:hover": {
                              borderColor: design.locked ? "divider" : "primary.light",
                            },
                          }}
                        >
                          {design.locked && (
                            <LockIcon sx={{ fontSize: 20, color: "text.disabled" }} />
                          )}
                          {!design.locked && selectedDesign === design.id && (
                            <CheckIcon sx={{ fontSize: 20, color: "primary.main" }} />
                          )}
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
          <Box sx={{ display: "flex", height: "100%" }}>
            {/* Left: Part Selectors */}
            <Box
              sx={{
                width: 80,
                borderRight: 1,
                borderColor: "divider",
                display: "flex",
                flexDirection: "column",
                py: 2,
                gap: 1,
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
                    py: 1.5,
                    px: 1,
                    cursor: "pointer",
                    bgcolor: activePart === part.id ? "action.selected" : "transparent",
                    borderLeft: activePart === part.id ? 3 : 0,
                    borderColor: "primary.main",
                    "&:hover": { bgcolor: "action.hover" },
                  }}
                >
                  <Box
                    sx={{
                      color: activePart === part.id ? "primary.main" : "text.secondary",
                      mb: 0.5,
                    }}
                  >
                    {part.icon}
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: 10,
                      textAlign: "center",
                      color: activePart === part.id ? "primary.main" : "text.secondary",
                      fontWeight: activePart === part.id ? 600 : 400,
                    }}
                  >
                    {part.label}
                  </Typography>
                </Box>
              ))}

              {/* Individual Selection (Locked) */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  py: 1.5,
                  px: 1,
                  opacity: 0.5,
                  cursor: "not-allowed",
                  mt: 2,
                  borderTop: 1,
                  borderColor: "divider",
                }}
              >
                <LockIcon sx={{ fontSize: 20, color: "text.disabled", mb: 0.5 }} />
                <Typography
                  variant="caption"
                  sx={{ fontSize: 9, textAlign: "center", color: "text.disabled" }}
                >
                  Individual Selection
                </Typography>
              </Box>
            </Box>

            {/* Right: Color Grid */}
            <Box sx={{ flex: 1, p: 2 }}>
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={500}
                sx={{ mb: 1.5, display: "block" }}
              >
                {isThreadSelected ? "SELECT THREAD" : "SELECT COLOR"}
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: isThreadSelected ? "repeat(4, 1fr)" : "repeat(4, 1fr)",
                  gap: 1.5,
                }}
              >
                {currentColors.map((option) => (
                  <Tooltip key={option.id} title={option.name} arrow placement="top">
                    <IconButton
                      onClick={() => onColorChange(activePart, option.color)}
                      sx={{
                        width: 44,
                        height: isThreadSelected ? 60 : 44,
                        bgcolor: option.color,
                        border: 2,
                        borderColor:
                          partColors[activePart] === option.color ? "primary.main" : "divider",
                        borderRadius: isThreadSelected ? 2 : 1.5,
                        transition: "all 0.15s ease",
                        "&:hover": {
                          bgcolor: option.color,
                          transform: "scale(1.05)",
                        },
                      }}
                    >
                      {partColors[activePart] === option.color && (
                        <CheckIcon
                          sx={{
                            fontSize: 20,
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
            </Box>
          </Box>
        )}

        {/* CUSTOMISE TAB (AI Generator) */}
        {activeTab === "customise" && (
          <Box
            sx={{
              p: 2,
              display: "flex",
              flexDirection: "column",
              gap: 2,
              overflow: "auto",
              flex: 1,
            }}
          >
            <Typography variant="subtitle2" fontWeight={600}>
              AI Texture Generator
            </Typography>

            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: "block" }}>
                Describe the pattern or texture you want
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder="E.g., Leather dragon scales, futuristic hexagon pattern, vintage floral..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={isGenerating}
                sx={{
                  "& .MuiOutlinedInput-root": { fontSize: 13 },
                  bgcolor: "background.default",
                }}
              />
            </Box>

            <Button
              variant="contained"
              fullWidth
              onClick={handleGenerate}
              disabled={!prompt || isGenerating}
              startIcon={
                isGenerating ? <CircularProgress size={16} color="inherit" /> : <AutoAwesomeIcon />
              }
              sx={{ textTransform: "none" }}
            >
              {isGenerating ? "Generating..." : "Generate Texture"}
            </Button>

            {error && (
              <Typography variant="caption" color="error" sx={{ textAlign: "center" }}>
                {error}
              </Typography>
            )}

            {generatedImage && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 1 }}>
                <Typography variant="caption" fontWeight={600} color="text.secondary">
                  PREVIEW
                </Typography>
                <Card
                  variant="outlined"
                  sx={{ position: "relative", aspectRatio: "1/1", overflow: "hidden" }}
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
          </Box>
        )}
      </Box>
    </Box>
  )
}
