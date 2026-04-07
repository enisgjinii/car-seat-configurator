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
        bgcolor: { xs: "rgba(0,0,0,0.04)", md: "rgba(255,255,255,0.92)" },
        backdropFilter: { xs: "none", md: "blur(12px)" },
        border: { xs: "1px solid rgba(0,0,0,0.07)", md: "none" },
        borderRadius: { xs: "10px", md: "14px" },
        p: { xs: "3px", md: 0.4 },
        boxShadow: { xs: "none", md: "0 4px 24px rgba(0,0,0,0.08)" },
        width: "100%",
        minWidth: 0,
        overflow: "hidden",
      }}
    >
      <Tabs
        value={selectedSeat}
        onChange={(_, v) => onSelect(v as IndividualSeat)}
        variant="scrollable"
        scrollButtons={false}
        sx={{
          width: "100%",
          minHeight: { xs: 30, sm: 34, md: 40 },
          "& .MuiTab-root": {
            minHeight: { xs: 30, sm: 34, md: 40 },
            minWidth: "auto",
            flex: 1,
            borderRadius: "8px",
            textTransform: "none",
            fontWeight: 600,
            fontSize: { xs: "0.62rem", sm: "0.78rem", lg: "0.88rem" },
            px: { xs: 0.5, sm: 1.75, lg: 2.5 },
            py: 0,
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
