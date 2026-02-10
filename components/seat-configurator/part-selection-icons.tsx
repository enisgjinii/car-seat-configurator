"use client"

import { Box, Tooltip, Typography } from "@mui/material"
import { motion } from "framer-motion"

import type { SeatPart } from "../../hooks/use-seat-configurator"

interface PartSelectionIconsProps {
  activePart: SeatPart
  onPartSelect: (part: SeatPart) => void
  partColors: Record<string, string>
}

export function PartSelectionIcons({
  activePart,
  onPartSelect,
  partColors,
}: PartSelectionIconsProps) {
  const parts: { id: SeatPart; label: string }[] = [
    { id: "center", label: "Center" },
    { id: "side", label: "Side" },
    { id: "thread", label: "Thread" },
    { id: "head", label: "Headrest" },
  ]

  return (
    <Box
      sx={{
        position: "absolute",
        right: 30,
        top: "50%",
        transform: "translateY(-50%)",
        zIndex: 10,
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      {parts.map((part) => (
        <Tooltip key={part.id} title={part.label} placement="left" arrow>
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
            <Box
              onClick={() => onPartSelect(part.id)}
              sx={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                bgcolor: activePart === part.id ? "black" : "white",
                color: activePart === part.id ? "white" : "black",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                position: "relative",
                border: "2px solid",
                borderColor: activePart === part.id ? "black" : "transparent",
              }}
            >
              {/* Color indicator dot */}
              <Box
                sx={{
                  position: "absolute",
                  top: -2,
                  right: -2,
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  bgcolor: partColors[part.id] || "#ccc",
                  border: "2px solid white",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                }}
              />
              <Typography variant="caption" fontWeight={700}>
                {part.label.substring(0, 1)}
              </Typography>
            </Box>
          </motion.div>
        </Tooltip>
      ))}
    </Box>
  )
}
