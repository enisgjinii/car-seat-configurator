"use client"

import MenuIcon from "@mui/icons-material/Menu"
import TuneIcon from "@mui/icons-material/Tune"
import { Box, IconButton, Stack } from "@mui/material"

interface MobileControlsProps {
  onToggleSidebar: () => void
  onTogglePartSelector: () => void
  showCustomizer?: boolean
}

export function MobileControls({
  onToggleSidebar,
  onTogglePartSelector,
  showCustomizer = false,
}: MobileControlsProps) {
  const buttonStyles = {
    bgcolor: "rgba(255,255,255,0.9)",
    backdropFilter: "blur(10px)",
    boxShadow: "0 8px 22px rgba(15, 23, 42, 0.12)",
    border: "1px solid rgba(15, 23, 42, 0.08)",
    "&:hover": { bgcolor: "grey.100" },
  } as const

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
      <Stack direction="row" spacing={1}>
        {showCustomizer ? (
          <IconButton onClick={onTogglePartSelector} size="small" sx={buttonStyles}>
            <TuneIcon sx={{ fontSize: 20 }} />
          </IconButton>
        ) : null}
        <IconButton onClick={onToggleSidebar} size="small" sx={buttonStyles}>
          <MenuIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Stack>
    </Box>
  )
}
