"use client"

import { motion } from "framer-motion"
import {
  Box,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  Card,
  CardActionArea,
  IconButton,
  Tooltip,
  Divider,
} from "@mui/material"
import CheckIcon from "@mui/icons-material/Check"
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

export function PartSelector({ activePart, setActivePart, partColors, onColorChange }: PartSelectorProps) {
  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", overflow: "hidden", bgcolor: "background.paper" }}>
      {/* Color Picker */}
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={500} sx={{ mb: 1.5, display: "block" }}>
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
                  borderColor: partColors[activePart] === option.color ? "primary.main" : "divider",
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
                      color: option.color === "#1a1a1a" || option.color === "#36454f" || option.color === "#800020" || option.color === "#8b0000" || option.color === "#1e3a5f" ? "white" : "black",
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
  )
}
