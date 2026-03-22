"use client"

import AirlineSeatReclineExtraIcon from "@mui/icons-material/AirlineSeatReclineExtra"
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"
import ChairIcon from "@mui/icons-material/Chair"
import WeekendIcon from "@mui/icons-material/Weekend"
import { Box, Typography } from "@mui/material"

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
    <>
      {parts.map((part) => (
        <Box
          key={part.id}
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 0.4,
            minWidth: { xs: 52, md: "auto" },
          }}
        >
          <Box
            onClick={() => onPartSelect(part.id)}
            role="button"
            aria-label={part.label}
            sx={{
              width: { xs: 44, md: 56 },
              height: { xs: 44, md: 56 },
              borderRadius: 3,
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
              "& svg": { fontSize: { xs: 20, md: 24 } },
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
                width: { xs: 12, md: 16 },
                height: { xs: 12, md: 16 },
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

          <Typography
            sx={{
              fontSize: { xs: 10, md: 11 },
              lineHeight: 1.1,
              fontWeight: activePart === part.id ? 700 : 600,
              color: activePart === part.id ? "text.primary" : "text.secondary",
              textAlign: "center",
              letterSpacing: "0.02em",
              userSelect: "none",
              maxWidth: { xs: 52, md: 64 },
            }}
          >
            {part.label}
          </Typography>
        </Box>
      ))}
    </>
  )
}
