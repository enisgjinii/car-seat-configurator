"use client"

import { Box, Tab, Tabs } from "@mui/material"

import type { IndividualSeat } from "../../hooks/use-seat-configurator"

interface SeatSelectionTabsProps {
  selectedSeat: IndividualSeat
  onSelect: (selection: IndividualSeat) => void
}

export function SeatSelectionTabs({ selectedSeat, onSelect }: SeatSelectionTabsProps) {
  return (
    <Box
      sx={{
        bgcolor: "rgba(255, 255, 255, 0.9)",
        backdropFilter: "blur(10px)",
        borderRadius: 4,
        p: 0.5,
        boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
        display: { xs: "none", md: "block" },
        // Positioning is handled by parent
      }}
    >
      <Tabs
        value={selectedSeat}
        onChange={(_, v) => onSelect(v as IndividualSeat)}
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
        <Tab value="all" label="All Seats" />
        <Tab value="driver" label="Driver" />
        <Tab value="passenger" label="Passenger" />
        <Tab value="rear" label="Rear" />
      </Tabs>
    </Box>
  )
}
