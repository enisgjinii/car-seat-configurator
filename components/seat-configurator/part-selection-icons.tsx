"use client"

import AirlineSeatReclineExtraIcon from "@mui/icons-material/AirlineSeatReclineExtra"
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"
import ChairIcon from "@mui/icons-material/Chair"
import WeekendIcon from "@mui/icons-material/Weekend"
import { Box, Tooltip } from "@mui/material"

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
  const parts: { id: SeatPart; label: string; icon: React.ReactNode }[] = [
    { id: "center", label: "Center", icon: <WeekendIcon /> },
    { id: "side", label: "Side", icon: <AirlineSeatReclineExtraIcon /> },
    { id: "thread", label: "Thread", icon: <AutoAwesomeIcon /> },
    { id: "head", label: "Headrest", icon: <ChairIcon /> },
  ]

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      {parts.map((part) => (
        <Tooltip key={part.id} title={part.label} placement="left" arrow>
          <Box
            onClick={() => onPartSelect(part.id)}
            sx={{
              width: 56,
              height: 56,
              borderRadius: 3, // Less rounded (approx 12px)
              bgcolor: activePart === part.id ? "black" : "white",
              color: activePart === part.id ? "white" : "text.secondary",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
              transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
              position: "relative",
              border: "2px solid",
              borderColor: activePart === part.id ? "black" : "transparent",
              "&:hover": {
                transform: "scale(1.1)",
                color: activePart === part.id ? "white" : "black",
              },
              "&:active": {
                transform: "scale(0.95)",
              },
            }}
          >
            {/* Color indicator dot */}
            <Box
              sx={{
                position: "absolute",
                top: -4,
                right: -4,
                width: 16,
                height: 16,
                borderRadius: "50%",
                bgcolor:
                  partColors[part.id] && !partColors[part.id].startsWith("/")
                    ? partColors[part.id]
                    : "#ccc",
                backgroundImage:
                  partColors[part.id] && partColors[part.id].startsWith("/")
                    ? `url(${partColors[part.id]})`
                    : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
                border: "2px solid white",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
              }}
            />

            {part.icon}
          </Box>
        </Tooltip>
      ))}
    </Box>
  )
}
