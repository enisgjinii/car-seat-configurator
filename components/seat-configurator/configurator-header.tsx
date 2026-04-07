"use client"

import EditIcon from "@mui/icons-material/Edit"
import { Box, IconButton, Tooltip, Typography } from "@mui/material"
import { memo } from "react"

interface ConfiguratorHeaderProps {
  logo?: string
  brand: string
  model: string
  year: string
  onEditVehicle?: () => void
  showEditButton?: boolean
}

export const ConfiguratorHeader = memo(function ConfiguratorHeader({
  logo,
  brand,
  model,
  year,
  onEditVehicle,
  showEditButton,
}: ConfiguratorHeaderProps) {
  return (
    <Box
      sx={{
        position: "absolute",
        top: { xs: 10, sm: 12, md: 20 },
        left: { xs: 6, sm: 12, md: 20 },
        zIndex: 10,
        display: "flex",
        alignItems: "center",
        gap: { xs: 0.5, sm: 1, md: 2 },
        bgcolor: { xs: "rgba(255,255,255,0.95)", md: "transparent" },
        backdropFilter: { xs: "blur(12px)", md: "none" },
        borderRadius: { xs: "10px", md: 0 },
        border: { xs: "1px solid rgba(0,0,0,0.07)", md: "none" },
        px: { xs: 1, sm: 1.5, md: 0 },
        py: { xs: 0.5, sm: 0.75, md: 0 },
        boxShadow: { xs: "none", md: "none" },
        maxWidth: { xs: "calc(100vw - 130px)", sm: "calc(100vw - 120px)", md: "none" },
      }}
    >
      <Box
        component="img"
        src="/logo.jpg"
        alt="MySeat Logo"
        sx={{
          height: { xs: 20, sm: 26, md: 40 },
          width: "auto",
          flexShrink: 0,
        }}
      />

      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="body2"
          noWrap
          sx={{
            color: "text.primary",
            fontWeight: 700,
            fontSize: { xs: 11, sm: 12, md: 14 },
            lineHeight: 1.3,
          }}
        >
          {brand} {model}
        </Typography>
        <Typography
          variant="caption"
          noWrap
          sx={{
            color: "text.secondary",
            fontSize: { xs: 10, sm: 11, md: 13 },
            display: "block",
            lineHeight: 1.2,
          }}
        >
          {year}
        </Typography>
      </Box>

      {showEditButton && onEditVehicle && (
        <Tooltip title="Change vehicle" arrow>
          <IconButton
            onClick={onEditVehicle}
            size="small"
            sx={{
              bgcolor: "rgba(0,0,0,0.05)",
              border: "1px solid rgba(0,0,0,0.07)",
              borderRadius: "8px",
              flexShrink: 0,
              width: { xs: 28, sm: 30, md: 34 },
              height: { xs: 28, sm: 30, md: 34 },
              "&:hover": { bgcolor: "rgba(0,0,0,0.1)" },
              "&:active": { transform: "scale(0.93)" },
            }}
          >
            <EditIcon sx={{ fontSize: { xs: 14, sm: 16, md: 18 } }} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  )
})
