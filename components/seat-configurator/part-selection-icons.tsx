"use client"

import AirlineSeatReclineExtraIcon from "@mui/icons-material/AirlineSeatReclineExtra"
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"
import ChairIcon from "@mui/icons-material/Chair"
import WeekendIcon from "@mui/icons-material/Weekend"
import { Box, Typography } from "@mui/material"
import { memo } from "react"

import type { SeatPart } from "../../hooks/use-seat-configurator"

interface PartSelectionIconsProps {
  activePart: SeatPart
  onPartSelect: (part: SeatPart) => void
  partColors: Record<string, string>
}

export const PartSelectionIcons = memo(function PartSelectionIcons({
  activePart,
  onPartSelect,
  partColors,
}: PartSelectionIconsProps) {
  const parts: { id: SeatPart; label: string; icon: React.ReactNode }[] = [
    { id: "center", label: "Center", icon: <WeekendIcon /> },
    { id: "side", label: "Side", icon: <AirlineSeatReclineExtraIcon /> },
    { id: "thread", label: "Thread", icon: <AutoAwesomeIcon /> },
    { id: "head", label: "Head", icon: <ChairIcon /> },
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
            gap: 0.3,
            minWidth: { xs: 46, md: "auto" },
          }}
        >
          <Box
            onClick={() => onPartSelect(part.id)}
            role="button"
            aria-label={part.label}
            sx={{
              width: { xs: 40, sm: 44, md: 52 },
              height: { xs: 40, sm: 44, md: 52 },
              borderRadius: { xs: 2, md: 3 },
              bgcolor: activePart === part.id ? "black" : "rgba(255,255,255,0.92)",
              color: activePart === part.id ? "white" : "text.secondary",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
              transition: "all 0.15s ease",
              position: "relative",
              border: "1.5px solid",
              borderColor: activePart === part.id ? "black" : "rgba(0,0,0,0.06)",
              backdropFilter: "blur(8px)",
              "& svg": { fontSize: { xs: 18, sm: 20, md: 24 } },
              "&:hover": {
                transform: "scale(1.08)",
                color: activePart === part.id ? "white" : "black",
              },
              "&:active": {
                transform: "scale(0.94)",
              },
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: -3,
                right: -3,
                width: { xs: 10, sm: 12, md: 14 },
                height: { xs: 10, sm: 12, md: 14 },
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
                border: "1.5px solid white",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              }}
            />

            {part.icon}
          </Box>

          <Typography
            sx={{
              fontSize: { xs: 9, sm: 10, md: 11 },
              lineHeight: 1.1,
              fontWeight: activePart === part.id ? 700 : 600,
              color: activePart === part.id ? "text.primary" : "text.secondary",
              textAlign: "center",
              letterSpacing: "0.02em",
              userSelect: "none",
            }}
          >
            {part.label}
          </Typography>
        </Box>
      ))}
    </>
  )
})
