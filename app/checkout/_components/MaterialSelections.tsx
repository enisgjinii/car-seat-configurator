"use client"

import { Box, Typography } from "@mui/material"

import { formatMaterialName } from "./types"

interface MaterialSelectionsProps {
  partColors: Record<string, string>
  appliedMaterials?: Record<string, { id: string; price: number } | null>
  seatPreviewImages?: string[]
}

const PARTS = [
  { id: "center", label: "Middle" },
  { id: "side", label: "Side Part" },
  { id: "thread", label: "Thread Part" },
  { id: "head", label: "AI Part" },
] as const

export function MaterialSelections({ partColors, appliedMaterials }: MaterialSelectionsProps) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {PARTS.map((part, i) => {
        const materialInfo = appliedMaterials?.[part.id]
        const colorCode = partColors?.[part.id]
        const materialName = materialInfo ? formatMaterialName(materialInfo.id) : "Standard"

        return (
          <Box
            key={part.id}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
            }}
          >
            {/* Swatch */}
            <Box
              sx={{
                width: 40,
                height: 40,
                flexShrink: 0,
                borderRadius: 1,
                bgcolor: colorCode || "#e0e0e0",
                border: "1px solid #e0deda",
                boxShadow: colorCode
                  ? `0 0 0 1px ${colorCode}33, inset 0 0 8px rgba(0,0,0,0.08)`
                  : "none",
              }}
            />

            {/* Info */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: "0.65rem",
                  letterSpacing: "0.1em",
                  color: "#aaa",
                  textTransform: "uppercase",
                  fontWeight: 600,
                  mb: 0.25,
                }}
              >
                {part.label}
              </Typography>
              <Typography
                sx={{
                  fontSize: "0.875rem",
                  color: "#333",
                  fontWeight: 500,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {materialName}
              </Typography>
            </Box>

            {/* Hex */}
            {colorCode && (
              <Typography
                sx={{
                  fontSize: "0.7rem",
                  color: "#bbb",
                  fontFamily: "monospace",
                  flexShrink: 0,
                }}
              >
                {colorCode.toUpperCase()}
              </Typography>
            )}
          </Box>
        )
      })}
    </Box>
  )
}
