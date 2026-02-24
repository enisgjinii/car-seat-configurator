"use client"

import MenuIcon from "@mui/icons-material/Menu"
import { Box, IconButton } from "@mui/material"

interface MobileControlsProps {
  onToggleSidebar: () => void
  onTogglePartSelector: () => void
}

export function MobileControls({ onToggleSidebar }: MobileControlsProps) {
  return (
    <Box
      sx={{
        position: "absolute",
        top: 12,
        right: 12,
        zIndex: 20,
        display: { md: "none" },
      }}
    >
      <IconButton
        onClick={onToggleSidebar}
        size="small"
        sx={{
          bgcolor: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(8px)",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          "&:hover": { bgcolor: "grey.100" },
        }}
      >
        <MenuIcon sx={{ fontSize: 20 }} />
      </IconButton>
    </Box>
  )
}
