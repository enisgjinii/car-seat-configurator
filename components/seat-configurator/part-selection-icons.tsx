"use client"

import AirlineSeatReclineExtraIcon from "@mui/icons-material/AirlineSeatReclineExtra"
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"
import ChairIcon from "@mui/icons-material/Chair"
import CheckCircleIcon from "@mui/icons-material/CheckCircle"
import WeekendIcon from "@mui/icons-material/Weekend"
import { Box, Typography } from "@mui/material"
import { memo } from "react"

import type { AppliedMaterials, SeatPart } from "../../hooks/use-seat-configurator"

interface PartSelectionIconsProps {
  activePart: SeatPart
  onPartSelect: (part: SeatPart) => void
  partColors: Record<string, string>
  appliedMaterials?: AppliedMaterials
}

export const PartSelectionIcons = memo(function PartSelectionIcons({
  activePart,
  onPartSelect,
  partColors,
  appliedMaterials,
}: PartSelectionIconsProps) {
  const parts: { id: SeatPart; label: string; icon: React.ReactNode }[] = [
    { id: "center", label: "Center", icon: <WeekendIcon /> },
    { id: "side", label: "Side", icon: <AirlineSeatReclineExtraIcon /> },
    { id: "thread", label: "Thread", icon: <AutoAwesomeIcon /> },
    { id: "head", label: "Head", icon: <ChairIcon /> },
  ]

  return (
    <>
      {parts.map((part) => {
        const isApplied = appliedMaterials?.[part.id] != null

        return (
          <Box
            key={part.id}
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: { xs: 0, md: 0.3 },
              minWidth: { xs: "auto", md: "auto" },
            }}
          >
            <Box
              onClick={() => onPartSelect(part.id)}
              role="button"
              aria-label={part.label}
              sx={{
                width: { xs: 32, sm: 38, md: 52 },
                height: { xs: 32, sm: 38, md: 52 },
                borderRadius: "8px",
                bgcolor: activePart === part.id ? "black" : "rgba(0,0,0,0.05)",
                color: activePart === part.id ? "white" : "text.secondary",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                boxShadow: "none",
                transition: "all 0.15s ease",
                position: "relative",
                border: "1px solid",
                borderColor: activePart === part.id ? "black" : "rgba(0,0,0,0.07)",
                backdropFilter: "blur(8px)",
                "& svg": { fontSize: { xs: 15, sm: 18, md: 24 } },
                "&:hover": {
                  bgcolor: activePart === part.id ? "black" : "rgba(0,0,0,0.09)",
                  color: activePart === part.id ? "white" : "text.primary",
                },
                "&:active": {
                  transform: "scale(0.93)",
                },
              }}
            >
              {/* Color dot */}
              <Box
                sx={{
                  position: "absolute",
                  top: -2,
                  right: -2,
                  width: { xs: 8, sm: 10, md: 14 },
                  height: { xs: 8, sm: 10, md: 14 },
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
                  display: isApplied ? "none" : "block",
                }}
              />

              {/* Applied checkmark badge */}
              {isApplied && (
                <CheckCircleIcon
                  sx={{
                    position: "absolute",
                    top: -4,
                    right: -4,
                    fontSize: { xs: 12, sm: 14, md: 18 },
                    color: "success.main",
                    bgcolor: "white",
                    borderRadius: "50%",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
                  }}
                />
              )}

              {part.icon}
            </Box>

            {/* Label: hide on xs, show on md+ */}
            <Typography
              sx={{
                display: { xs: "none", md: "block" },
                fontSize: 11,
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
        )
      })}
    </>
  )
})
