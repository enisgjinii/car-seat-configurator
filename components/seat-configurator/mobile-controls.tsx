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
    bgcolor: "rgba(255,255,255,0.92)",
    backdropFilter: "blur(12px)",
    boxShadow: "0 4px 16px rgba(15, 23, 42, 0.1)",
    border: "1px solid rgba(15, 23, 42, 0.06)",
    width: { xs: 38, sm: 42 },
    height: { xs: 38, sm: 42 },
    "&:hover": { bgcolor: "grey.100" },
    "&:active": { transform: "scale(0.92)" },
    transition: "all 0.15s ease",
  } as const

  return (
    <Box
      sx={{
        position: "absolute",
        top: { xs: 10, sm: 12 },
        right: { xs: 10, sm: 12 },
        zIndex: 20,
        display: { md: "none" },
      }}
    >
      <Stack direction="row" spacing={0.75}>
        {showCustomizer ? (
          <IconButton onClick={onTogglePartSelector} size="small" sx={buttonStyles}>
            <TuneIcon sx={{ fontSize: { xs: 18, sm: 20 } }} />
          </IconButton>
        ) : null}
        <IconButton onClick={onToggleSidebar} size="small" sx={buttonStyles}>
          <MenuIcon sx={{ fontSize: { xs: 18, sm: 20 } }} />
        </IconButton>
      </Stack>
    </Box>
  )
})
