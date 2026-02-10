"use client"

import MenuIcon from "@mui/icons-material/Menu"
import PaletteIcon from "@mui/icons-material/Palette"
import { Box, IconButton } from "@mui/material"

interface MobileControlsProps {
  onToggleSidebar: () => void
  onTogglePartSelector: () => void
}

export function MobileControls({ onToggleSidebar, onTogglePartSelector }: MobileControlsProps) {
  return (
    <>
      <Box
        sx={{
          position: "absolute",
          top: 20,
          right: 20,
          zIndex: 20,
          display: { md: "none" },
        }}
      >
        <IconButton
          onClick={onToggleSidebar}
          sx={{
            bgcolor: "white",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            "&:hover": { bgcolor: "grey.100" },
          }}
        >
          <MenuIcon />
        </IconButton>
      </Box>

      <Box
        sx={{
          position: "absolute",
          bottom: 20,
          right: 20,
          zIndex: 20,
          display: { md: "none" },
        }}
      >
        <IconButton
          onClick={onTogglePartSelector}
          sx={{
            bgcolor: "black",
            color: "white",
            width: 56,
            height: 56,
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            "&:hover": { bgcolor: "grey.900" },
          }}
        >
          <PaletteIcon />
        </IconButton>
      </Box>
    </>
  )
}
