"use client"

import { Box, Typography } from "@mui/material"

import type { VehicleInfo } from "./types"
import { seatSelectionLabels } from "./types"

interface VehicleInfoTableProps {
  vehicleInfo: VehicleInfo
  seatSelection: string
}

export function VehicleInfoTable({ vehicleInfo, seatSelection }: VehicleInfoTableProps) {
  const rows = [
    { label: "Brand", value: vehicleInfo.brand },
    { label: "Model", value: vehicleInfo.model },
    { label: "Year", value: vehicleInfo.year },
    { label: "Number of Seats", value: seatSelectionLabels[seatSelection] || seatSelection },
    { label: "Seat Type", value: "Custom Design" },
  ]

  return (
    <Box>
      {/* Stat grid */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        {rows.map((row) => (
          <Box key={row.label}>
            <Typography
              sx={{
                fontSize: "0.65rem",
                letterSpacing: "0.1em",
                color: "#aaa",
                textTransform: "uppercase",
                mb: 0.5,
                fontWeight: 600,
              }}
            >
              {row.label}
            </Typography>
            <Typography
              sx={{
                fontSize: "0.95rem",
                color: "#1a1a1a",
                fontWeight: 600,
                lineHeight: 1.2,
              }}
            >
              {row.value}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
