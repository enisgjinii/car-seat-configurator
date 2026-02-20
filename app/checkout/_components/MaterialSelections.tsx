"use client"

import { Box, Typography } from "@mui/material"

import { formatMaterialName } from "./types"

interface MaterialSelectionsProps {
  partColors: Record<string, string>
  appliedMaterials?: Record<string, { id: string; price: number } | null>
  seatPreviewImages?: string[]
}

const PARTS = ["center", "side", "thread", "head"] as const

export function MaterialSelections({
  partColors,
  appliedMaterials,
  seatPreviewImages,
}: MaterialSelectionsProps) {
  return (
    <Box
      sx={{
        borderBottom: "1px solid #e8e7e3",
        px: { xs: 3, md: 4 },
        py: 3,
      }}
    >
      <Typography
        sx={{
          fontSize: "0.68rem",
          letterSpacing: "0.18em",
          color: "#1a1a1a",
          fontWeight: 700,
          textTransform: "uppercase",
          mb: 2.5,
        }}
      >
        Materials
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 0 }}>
        {PARTS.map((part, i) => {
          const materialInfo = appliedMaterials?.[part]
          const colorCode = partColors?.[part]
          const label = part.charAt(0).toUpperCase() + part.slice(1)
          const materialName = materialInfo ? formatMaterialName(materialInfo.id) : "Standard"

          return (
            <Box
              key={part}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2.5,
                py: 1.5,
                borderBottom: i < PARTS.length - 1 ? "1px solid #ebebeb" : "none",
              }}
            >
              {/* Swatch */}
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  flexShrink: 0,
                  borderRadius: "2px",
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
                  {label}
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

      {/* Shots strip */}
      {(() => {
        const validShots = (seatPreviewImages ?? []).filter((img) => img && img.length > 10)
        return validShots.length > 0 ? (
          <Box sx={{ mt: 2.5, pt: 2.5, borderTop: "1px solid #ebebeb" }}>
            <Typography
              sx={{
                fontSize: "0.68rem",
                letterSpacing: "0.18em",
                color: "#1a1a1a",
                fontWeight: 700,
                textTransform: "uppercase",
                mb: 1.5,
              }}
            >
              Shots
            </Typography>
            <Box
              sx={{
                display: "flex",
                gap: 1,
                overflowX: "auto",
                "&::-webkit-scrollbar": { height: 3 },
                "&::-webkit-scrollbar-thumb": { bgcolor: "#d0cfc9" },
              }}
            >
              {validShots.map((img, i) => (
                <Box
                  key={i}
                  sx={{
                    width: 72,
                    height: 52,
                    flexShrink: 0,
                    overflow: "hidden",
                    borderRadius: "2px",
                    border: "1px solid #e0e0e0",
                    opacity: 0.8,
                    transition: "all 0.2s",
                    "&:hover": { opacity: 1, borderColor: "#1a1a1a" },
                  }}
                >
                  <img
                    src={img}
                    alt={`shot-${i + 1}`}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                </Box>
              ))}
            </Box>
          </Box>
        ) : null
      })()}
    </Box>
  )
}
