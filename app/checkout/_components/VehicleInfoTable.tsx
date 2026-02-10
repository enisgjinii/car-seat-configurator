"use client"

import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
} from "@mui/material"

import type { VehicleInfo } from "./types"
import { seatSelectionLabels } from "./types"

interface VehicleInfoTableProps {
  vehicleInfo: VehicleInfo
  seatSelection: string
}

export function VehicleInfoTable({ vehicleInfo, seatSelection }: VehicleInfoTableProps) {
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
      <Box sx={headerStyle}>Vehicle Information</Box>
      <Box sx={{ p: 2, flex: 1 }}>
        <TableContainer component={Paper} elevation={0} sx={{ mb: 2, border: "1px solid #eee" }}>
          <Table size="small">
            <TableBody>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, color: "text.secondary" }}>BRAND</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  {vehicleInfo.brand}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, color: "text.secondary" }}>MODEL</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  {vehicleInfo.model}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, color: "text.secondary" }}>YEAR</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  {vehicleInfo.year}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, color: "text.secondary" }}>TYPE</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  {seatSelectionLabels[seatSelection] || seatSelection}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>

        {/* Vehicle Placeholder/Image */}
        <Box
          sx={{
            mt: 4,
            aspectRatio: "16/9",
            bgcolor: "#f5f5f5",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 1,
            p: 2,
          }}
        >
          {/* Generic Car Icon/Image based on brand if available, else placeholder */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.jpg"
            alt="Vehicle Type"
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              opacity: 0.8,
              filter: "grayscale(100%)",
            }}
          />
        </Box>
        <Typography
          variant="caption"
          color="text.secondary"
          align="center"
          display="block"
          sx={{ mt: 1 }}
        >
          * Illustrative representation
        </Typography>
      </Box>
    </Box>
  )
}
