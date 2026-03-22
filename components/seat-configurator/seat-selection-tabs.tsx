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
        borderRadius: { xs: 3, md: 4 },
        p: 0.5,
        boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
        width: { xs: "100%", sm: "auto" },
        minWidth: 0,
      }}
    >
      <Tabs
        value={selectedSeat}
        onChange={(_, v) => onSelect(v as IndividualSeat)}
        variant="scrollable"
        scrollButtons={false}
        sx={{
          width: { xs: "100%", sm: "auto" },
          minHeight: { xs: 36, md: 40 },
          "& .MuiTab-root": {
            minHeight: { xs: 36, md: 40 },
            minWidth: "auto",
            flex: { xs: 1, sm: "initial" },
            borderRadius: 3,
            textTransform: "none",
            fontWeight: 600,
            fontSize: { xs: "0.75rem", sm: "0.8rem", lg: "0.9rem" },
            px: { xs: 1.5, sm: 2, lg: 3 },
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
