"use client"

import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"
import CheckIcon from "@mui/icons-material/Check"
import DeleteIcon from "@mui/icons-material/Delete"
import DownloadIcon from "@mui/icons-material/Download"
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CircularProgress,
  Divider,
  IconButton,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material"
import { motion } from "framer-motion"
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

const colorOptions = [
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
]

const parts: { id: SeatPart; label: string; description: string }[] = [
  { id: "center", label: "Center", description: "Main seating area" },
  { id: "side", label: "Side", description: "Bolsters and edges" },
  { id: "thread", label: "Thread", description: "Stitching color" },
  { id: "head", label: "Head", description: "Headrest area" },
  { id: "ai", label: "AI", description: "AI-generated patterns" },
]

export function PartSelector({
  activePart,
  setActivePart,
  partColors,
  onColorChange,
}: PartSelectorProps) {
  const [prompt, setPrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedImage, setGeneratedImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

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
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unknown error occurred")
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
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const handleDelete = () => {
    setGeneratedImage(null)
    setPrompt("")
    // Optionally reset the part color if it was the AI image?
    // For now just clear the preview.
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
      {activePart === "ai" ? (
        <Box
          sx={{ p: 2, display: "flex", flexDirection: "column", gap: 2, overflow: "auto", flex: 1 }}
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
      ) : (
        /* Standard Color Picker */
        <Box sx={{ p: 2 }}>
          <Typography
            variant="caption"
            color="text.secondary"
            fontWeight={500}
            sx={{ mb: 1.5, display: "block" }}
          >
            SELECT COLOR
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 1.5,
            }}
          >
            {colorOptions.map((option) => (
              <Tooltip key={option.id} title={option.name} arrow placement="top">
                <IconButton
                  onClick={() => onColorChange(activePart, option.color)}
                  sx={{
                    width: 48,
                    height: 48,
                    bgcolor: option.color,
                    border: 2,
                    borderColor:
                      partColors[activePart] === option.color ? "primary.main" : "divider",
                    borderRadius: 1.5,
                    transition: "all 0.15s ease",
                    "&:hover": {
                      bgcolor: option.color,
                      transform: "scale(1.1)",
                    },
                  }}
                >
                  {partColors[activePart] === option.color && (
                    <CheckIcon
                      sx={{
                        fontSize: 24,
                        color:
                          option.color === "#1a1a1a" ||
                          option.color === "#36454f" ||
                          option.color === "#800020" ||
                          option.color === "#8b0000" ||
                          option.color === "#1e3a5f"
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
      )}
    </Box>
  )
}
