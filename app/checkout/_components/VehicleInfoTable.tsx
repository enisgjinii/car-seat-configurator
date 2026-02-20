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
    { label: "Configuration", value: seatSelectionLabels[seatSelection] || seatSelection },
  ]

  return (
    <Box
      sx={{
        borderBottom: "1px solid #e8e7e3",
        px: { xs: 3, md: 4 },
        py: 3,
      }}
    >
      {/* Section label */}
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
        Vehicle
      </Typography>

      {/* Stat grid */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 0,
          border: "1px solid #e8e7e3",
          borderRadius: "2px",
          overflow: "hidden",
        }}
      >
        {rows.map((row, i) => (
          <Box
            key={row.label}
            sx={{
              px: 2,
              py: 1.75,
              borderRight: i % 2 === 0 ? "1px solid #e8e7e3" : "none",
              borderBottom: i < 2 ? "1px solid #e8e7e3" : "none",
              bgcolor: "#fafaf9",
            }}
          >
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
