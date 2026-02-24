"use client"

import EditIcon from "@mui/icons-material/Edit"
import { Box, IconButton, Tooltip, Typography } from "@mui/material"

interface ConfiguratorHeaderProps {
  logo?: string
  brand: string
  model: string
  year: string
  onEditVehicle?: () => void
  showEditButton?: boolean
}

export function ConfiguratorHeader({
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
        top: { xs: 12, md: 20 },
        left: { xs: 12, md: 20 },
        zIndex: 10,
        display: "flex",
        alignItems: "center",
        gap: { xs: 1, md: 2 },
        bgcolor: { xs: "rgba(255,255,255,0.85)", md: "transparent" },
        backdropFilter: { xs: "blur(10px)", md: "none" },
        borderRadius: { xs: 3, md: 0 },
        px: { xs: 1.5, md: 0 },
        py: { xs: 0.75, md: 0 },
        boxShadow: { xs: "0 2px 8px rgba(0,0,0,0.08)", md: "none" },
        maxWidth: { xs: "calc(100vw - 80px)", md: "none" },
      }}
    >
      {/* MySeat Logo */}
      <Box
        component="img"
        src="/logo.jpg"
        alt="MySeat Logo"
        sx={{
          height: { xs: 28, md: 40 },
          width: "auto",
          flexShrink: 0,
        }}
      />

      {/* Vehicle Info */}
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="body2"
          noWrap
          sx={{
            color: "text.primary",
            fontWeight: 600,
            fontSize: { xs: 12, md: 14 },
            lineHeight: 1.4,
          }}
        >
          {brand} {model}
        </Typography>
        <Typography
          variant="caption"
          noWrap
          sx={{
            color: "text.secondary",
            fontSize: { xs: 11, md: 13 },
            display: "block",
          }}
        >
          {year}
        </Typography>
      </Box>

      {/* Edit Button */}
      {showEditButton && onEditVehicle && (
        <Tooltip title="Change vehicle" arrow>
          <IconButton
            onClick={onEditVehicle}
            size="small"
            sx={{
              bgcolor: "rgba(0, 0, 0, 0.05)",
              flexShrink: 0,
              "&:hover": {
                bgcolor: "rgba(0, 0, 0, 0.1)",
              },
            }}
          >
            <EditIcon sx={{ fontSize: { xs: 16, md: 18 } }} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  )
}
