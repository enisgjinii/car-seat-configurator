"use client"

import MenuIcon from "@mui/icons-material/Menu"
import TuneIcon from "@mui/icons-material/Tune"
import { Badge, Box, IconButton, Stack } from "@mui/material"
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
    width: { xs: 36, sm: 40 },
    height: { xs: 36, sm: 40 },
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
          <Badge
            variant="dot"
            color="error"
            invisible={false}
            sx={{
              "& .MuiBadge-dot": {
                width: 7,
                height: 7,
                borderRadius: "50%",
                animation: "pulse-dot 2s ease-in-out infinite",
                "@keyframes pulse-dot": {
                  "0%, 100%": { opacity: 1, transform: "scale(1)" },
                  "50%": { opacity: 0.5, transform: "scale(1.3)" },
                },
              },
            }}
          >
            <IconButton onClick={onTogglePartSelector} size="small" sx={buttonStyles}>
              <TuneIcon sx={{ fontSize: { xs: 17, sm: 19 } }} />
            </IconButton>
          </Badge>
        ) : null}
        <IconButton onClick={onToggleSidebar} size="small" sx={buttonStyles}>
          <MenuIcon sx={{ fontSize: { xs: 17, sm: 19 } }} />
        </IconButton>
      </Stack>
    </Box>
  )
})
