"use client"

import { Box, Tab, Tabs } from "@mui/material"

import type { SeatSelection } from "../../hooks/use-seat-configurator"

interface SeatSelectionTabsProps {
  seatSelection: SeatSelection
  onSelect: (selection: SeatSelection) => void
}

export function SeatSelectionTabs({ seatSelection, onSelect }: SeatSelectionTabsProps) {
  return (
    <Box
      sx={{
        position: "absolute",
        bottom: 30,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 10,
        bgcolor: "rgba(255, 255, 255, 0.9)",
        backdropFilter: "blur(10px)",
        borderRadius: 4,
        p: 0.5,
        boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
        display: { xs: "none", md: "block" },
      }}
    >
      <Tabs
        value={seatSelection}
        onChange={(_, v) => onSelect(v as SeatSelection)}
        sx={{
          minHeight: 40,
          "& .MuiTab-root": {
            minHeight: 40,
            borderRadius: 3,
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.9rem",
            px: 3,
            transition: "all 0.2s",
            "&.Mui-selected": {
              bgcolor: "black",
              color: "white",
            },
          },
          "& .MuiTabs-indicator": {
            display: "none",
          },
        }}
      >
        <Tab value="driver_only" label="Driver Only" />
        <Tab value="driver_passenger" label="Driver + Passenger" />
        <Tab value="full_5" label="Full Set (5 Seats)" />
        <Tab value="full_7" label="Full Set (7 Seats)" />
      </Tabs>
    </Box>
  )
}
