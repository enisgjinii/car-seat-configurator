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
      {/* Part Selection */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: "divider" }}>
        <Typography variant="caption" color="text.secondary" fontWeight={500} sx={{ mb: 1.5, display: "block" }}>
          SELECT PART
        </Typography>
        <ToggleButtonGroup
          value={activePart}
          exclusive
          onChange={(_, val) => val && setActivePart(val)}
          fullWidth
          size="small"
        >
          {parts.map((part) => (
            <ToggleButton key={part.id} value={part.id} sx={{ fontWeight: 500 }}>
              {part.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>

      {/* Part Preview Cards */}
      <Box sx={{ p: 2, flex: 1, overflow: "auto" }}>
        <Typography variant="caption" color="text.secondary" fontWeight={500} sx={{ mb: 1.5, display: "block" }}>
          PART COLORS
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {parts.map((part) => (
            <motion.div
              key={part.id}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              <Card
                elevation={activePart === part.id ? 2 : 0}
                sx={{
                  border: 1,
                  borderColor: activePart === part.id ? "primary.main" : "divider",
                  transition: "all 0.15s ease",
                }}
              >
                <CardActionArea
                  onClick={() => setActivePart(part.id)}
                  sx={{ p: 1.5, display: "flex", alignItems: "center", gap: 1.5 }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 1,
                      bgcolor: partColors[part.id],
                      border: 1,
                      borderColor: "divider",
                      flexShrink: 0,
                    }}
                  />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600} color="text.primary">
                      {part.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {part.description}
                    </Typography>
                  </Box>
                </CardActionArea>
              </Card>
            </motion.div>
          ))}
        </Box>
      </Box>

      <Divider />

      {/* Color Picker */}
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={500} sx={{ mb: 1.5, display: "block" }}>
          SELECT COLOR
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 0.75,
          }}
        >
          {colorOptions.map((option) => (
            <Tooltip key={option.id} title={option.name} arrow placement="top">
              <IconButton
                onClick={() => onColorChange(activePart, option.color)}
                sx={{
                  width: 40,
                  height: 40,
                  bgcolor: option.color,
                  border: 2,
                  borderColor: partColors[activePart] === option.color ? "primary.main" : "divider",
                  borderRadius: 1,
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
                      fontSize: 18,
                      color: option.color === "#1a1a1a" || option.color === "#36454f" || option.color === "#800020" || option.color === "#8b0000" || option.color === "#1e3a5f" ? "white" : "black",
                      opacity: 0.7,
                    }} 
                  />
                )}
              </IconButton>
            </Tooltip>
          ))}
        </Box>
      </Box>

      {/* Summary */}
      <Box sx={{ p: 2, borderTop: 1, borderColor: "divider" }}>
        <Typography variant="caption" color="text.secondary" fontWeight={500} sx={{ mb: 1, display: "block" }}>
          CURRENT SELECTION
        </Typography>
        <Box sx={{ display: "flex", gap: 0.75 }}>
          {parts.map((part) => (
            <Box
              key={part.id}
              sx={{
                flex: 1,
                p: 1,
                borderRadius: 1,
                bgcolor: "action.hover",
                textAlign: "center",
              }}
            >
              <Box
                sx={{
                  width: 20,
                  height: 20,
                  borderRadius: 0.5,
                  bgcolor: partColors[part.id],
                  border: 1,
                  borderColor: "divider",
                  mx: "auto",
                  mb: 0.5,
                }}
              />
              <Typography variant="caption" fontWeight={500} color="text.secondary">
                {part.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  )
}
