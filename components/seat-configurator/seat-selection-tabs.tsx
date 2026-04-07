"use client"

import { Box, Tab, Tabs } from "@mui/material"
import { memo } from "react"

import type { IndividualSeat } from "../../hooks/use-seat-configurator"

interface SeatSelectionTabsProps {
  selectedSeat: IndividualSeat
  onSelect: (selection: IndividualSeat) => void
}

export const SeatSelectionTabs = memo(function SeatSelectionTabs({
  selectedSeat,
  onSelect,
}: SeatSelectionTabsProps) {
  return (
    <Box
      sx={{
        bgcolor: "rgba(255, 255, 255, 0.92)",
        backdropFilter: "blur(12px)",
        borderRadius: { xs: 2.5, md: 3.5 },
        p: 0.4,
        boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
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
          minHeight: { xs: 34, md: 40 },
          "& .MuiTab-root": {
            minHeight: { xs: 34, md: 40 },
            minWidth: "auto",
            flex: { xs: 1, sm: "initial" },
            borderRadius: 2.5,
            textTransform: "none",
            fontWeight: 600,
            fontSize: { xs: "0.68rem", sm: "0.78rem", lg: "0.88rem" },
            px: { xs: 1, sm: 1.75, lg: 2.5 },
            transition: "all 0.15s ease",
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
})
