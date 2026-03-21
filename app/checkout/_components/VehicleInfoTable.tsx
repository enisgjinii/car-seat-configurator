"use client"

import { Box, Typography } from "@mui/material"

import type { VehicleInfo } from "./types"
import { seatSelectionLabels } from "./types"

interface VehicleInfoTableProps {
  vehicleInfo: VehicleInfo
  seatSelection: string
}

export function VehicleInfoTable({ vehicleInfo, seatSelection }: VehicleInfoTableProps) {
  const seatLabel =
    seatSelection in seatSelectionLabels
      ? seatSelectionLabels[seatSelection as keyof typeof seatSelectionLabels]
      : seatSelection

  const rows = [
    { label: "Brand", value: vehicleInfo.brand },
    { label: "Model", value: vehicleInfo.model },
    { label: "Year", value: vehicleInfo.year },
    { label: "Number of Seats", value: seatLabel },
    { label: "Seat Type", value: "Custom Design" },
  ]

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
        gap: 1,
      }}
    >
      <Box
        sx={{
          gridColumn: { xs: "1 / -1", sm: "1 / -1" },
          p: 1.35,
          borderRadius: 3,
          bgcolor: "#f3ede3",
          border: "1px solid rgba(100,80,49,0.08)",
        }}
      >
        <Typography
          sx={{
            fontSize: "0.68rem",
            letterSpacing: "0.16em",
            color: "#8e7b5e",
            textTransform: "uppercase",
            mb: 0.45,
            fontWeight: 800,
          }}
        >
          Selected Vehicle
        </Typography>
        <Typography
          sx={{ fontSize: "1.15rem", color: "#211d18", fontWeight: 800, lineHeight: 1.2 }}
        >
          {vehicleInfo.brand} {vehicleInfo.model}
        </Typography>
        <Typography sx={{ mt: 0.35, color: "#736a5d", fontSize: "0.86rem" }}>
          {vehicleInfo.year} model year with {seatLabel.toLowerCase()}.
        </Typography>
      </Box>

      {rows.map((row) => (
        <Box
          key={row.label}
          sx={{
            p: 1.15,
            borderRadius: 2.5,
            bgcolor: "#fbf9f5",
            border: "1px solid rgba(33,28,20,0.08)",
          }}
        >
          <Typography
            sx={{
              fontSize: "0.65rem",
              letterSpacing: "0.12em",
              color: "#9b917f",
              textTransform: "uppercase",
              mb: 0.45,
              fontWeight: 700,
            }}
          >
            {row.label}
          </Typography>
          <Typography
            sx={{
              fontSize: "0.96rem",
              color: "#1f1b17",
              fontWeight: 700,
              lineHeight: 1.2,
            }}
          >
            {row.value}
          </Typography>
        </Box>
      ))}
    </Box>
  )
}
