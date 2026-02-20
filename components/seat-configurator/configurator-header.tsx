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
        top: 20,
        left: 20,
        zIndex: 10,
        display: "flex",
        alignItems: "center",
        gap: 2,
      }}
    >
      {/* MySeat Logo */}
      <Box
        component="img"
        src="/logo.jpg"
        alt="MySeat Logo"
        sx={{
          height: 40,
          width: "auto",
        }}
      />

      {/* Vehicle Info */}
      <Box>
        <Typography
          variant="body2"
          sx={{
            color: "text.primary",
            fontWeight: 600,
            fontSize: 14,
            lineHeight: 1.4,
          }}
        >
          {brand} {model}
        </Typography>
        <Typography
          variant="caption"
          sx={{
            color: "text.secondary",
            fontSize: 13,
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
              "&:hover": {
                bgcolor: "rgba(0, 0, 0, 0.1)",
              },
            }}
          >
            <EditIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  )
}
