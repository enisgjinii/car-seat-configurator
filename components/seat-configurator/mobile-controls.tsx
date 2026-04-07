"use client"

import MenuIcon from "@mui/icons-material/Menu"
import TuneIcon from "@mui/icons-material/Tune"
import { Box, IconButton, Stack } from "@mui/material"
import { memo } from "react"

interface MobileControlsProps {
  onToggleSidebar: () => void
  onTogglePartSelector: () => void
  showCustomizer?: boolean
}

export const MobileControls = memo(function MobileControls({
  onToggleSidebar,
  onTogglePartSelector,
  showCustomizer = false,
}: MobileControlsProps) {
  const buttonStyles = {
    bgcolor: "rgba(255,255,255,0.95)",
    backdropFilter: "blur(12px)",
    boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
    border: "1px solid rgba(0,0,0,0.08)",
    borderRadius: "10px",
    width: { xs: 34, sm: 38 },
    height: { xs: 34, sm: 38 },
    "&:hover": { bgcolor: "rgba(0,0,0,0.05)" },
    "&:active": { transform: "scale(0.93)" },
    transition: "all 0.15s ease",
  } as const

  return (
    <Box
      sx={{
        position: "absolute",
        top: { xs: 10, sm: 12 },
        right: { xs: 6, sm: 12 },
        zIndex: 20,
        display: { md: "none" },
      }}
    >
      <Stack direction="row" spacing={0.5}>
        {showCustomizer ? (
          <IconButton onClick={onTogglePartSelector} size="small" sx={buttonStyles}>
            <TuneIcon sx={{ fontSize: { xs: 16, sm: 18 } }} />
          </IconButton>
        ) : null}
        <IconButton onClick={onToggleSidebar} size="small" sx={buttonStyles}>
          <MenuIcon sx={{ fontSize: { xs: 16, sm: 18 } }} />
        </IconButton>
      </Stack>
    </Box>
  )
})
