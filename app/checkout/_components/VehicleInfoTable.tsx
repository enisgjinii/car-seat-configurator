"use client"

import { Box, Typography } from "@mui/material"
import { memo } from "react"

import type { VehicleInfo } from "./types"
import { seatSelectionLabels } from "./types"

interface VehicleInfoTableProps {
  vehicleInfo: VehicleInfo
  seatSelection: string
}

export const VehicleInfoTable = memo(function VehicleInfoTable({
  vehicleInfo,
  seatSelection,
}: VehicleInfoTableProps) {
  const seatLabel =
    seatSelection in seatSelectionLabels
      ? seatSelectionLabels[seatSelection as keyof typeof seatSelectionLabels]
      : seatSelection

  const rows = [
    { label: "Brand", value: vehicleInfo.brand },
    { label: "Model", value: vehicleInfo.model },
    { label: "Year", value: vehicleInfo.year },
    { label: "Seats", value: seatLabel },
    { label: "Type", value: "Custom Design" },
  ]

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
        gap: { xs: 0.75, sm: 1 },
      }}
    >
      <Box
        sx={{
          gridColumn: "1 / -1",
          p: { xs: 1.15, sm: 1.5 },
          borderRadius: { xs: 1.5, sm: 2 },
          bgcolor: "grey.900",
          color: "white",
          border: "1px solid",
          borderColor: "grey.800",
        }}
      >
        <Typography
          variant="caption"
          sx={{ letterSpacing: "0.08em", color: "grey.400", fontSize: "0.62rem" }}
        >
          Selected Vehicle
        </Typography>
        <Typography
          sx={{
            mt: 0.35,
            fontSize: { xs: "1rem", sm: "1.1rem" },
            fontWeight: 800,
            lineHeight: 1.2,
          }}
        >
          {vehicleInfo.brand} {vehicleInfo.model}
        </Typography>
        <Typography variant="body2" sx={{ mt: 0.35, color: "grey.400", fontSize: "0.78rem" }}>
          {vehicleInfo.year} &middot; {seatLabel.toLowerCase()}
        </Typography>
      </Box>

      {rows.map((row) => (
        <Box
          key={row.label}
          sx={{
            p: { xs: 1, sm: 1.15 },
            borderRadius: { xs: 1.5, sm: 1.5 },
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ letterSpacing: "0.08em", fontSize: { xs: "0.58rem", sm: "0.65rem" } }}
          >
            {row.label}
          </Typography>
          <Typography
            sx={{
              mt: 0.15,
              fontSize: { xs: "0.82rem", sm: "0.96rem" },
              fontWeight: 700,
              lineHeight: 1.2,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {row.value}
          </Typography>
        </Box>
      ))}
    </Box>
  )
})
