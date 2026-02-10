"use client"

import { Box, Stack, Typography } from "@mui/material"

import { formatMaterialName } from "./types"

interface MaterialSelectionsProps {
  partColors: Record<string, string>
  appliedMaterials?: Record<string, { id: string; price: number } | null>
}

export function MaterialSelections({ partColors, appliedMaterials }: MaterialSelectionsProps) {
  // Column Header Style
  const headerStyle = {
    bgcolor: "#e0e0e0",
    color: "black",
    py: 1.5,
    px: 2,
    fontWeight: 700,
    textTransform: "uppercase" as const,
    textAlign: "center" as const,
    borderBottom: "1px solid #ccc",
    fontSize: "0.9rem",
  }

  // Column Content Style
  const columnStyle = {
    bgcolor: "white",
    height: "100%",
    minHeight: "60vh",
    display: "flex",
    flexDirection: "column" as const,
    borderRight: "1px solid #eee",
  }

  return (
    <Box sx={columnStyle}>
      <Box sx={headerStyle}>Material Selections</Box>
      <Box sx={{ p: 2, flex: 1, overflowY: "auto" }}>
        <Stack spacing={2}>
          {["center", "side", "thread", "head"].map((part) => {
            // Get details from appliedMaterials or fallbacks
            const materialInfo = appliedMaterials?.[part]
            const colorCode = partColors?.[part]
            const label = part.charAt(0).toUpperCase() + part.slice(1)

            return (
              <Box
                key={part}
                sx={{ border: "1px solid #eee", borderRadius: 1, overflow: "hidden" }}
              >
                <Box
                  sx={{
                    bgcolor: "black",
                    color: "white",
                    px: 1.5,
                    py: 0.5,
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {label} Section
                </Box>
                <Box sx={{ p: 1.5, display: "flex", alignItems: "center", gap: 2 }}>
                  {/* Color Swatch */}
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      bgcolor: colorCode || "#ccc",
                      borderRadius: 1,
                      border: "1px solid #ddd",
                      boxShadow: "inset 0 0 10px rgba(0,0,0,0.1)",
                    }}
                  />
                  <Box>
                    <Typography variant="body2" fontWeight={700}>
                      {materialInfo ? formatMaterialName(materialInfo.id) : "Standard Color"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {colorCode}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            )
          })}
        </Stack>
      </Box>
    </Box>
  )
}
