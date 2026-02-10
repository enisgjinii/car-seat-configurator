"use client"

import { Box, Typography } from "@mui/material"

interface ConfiguratorHeaderProps {
  logo?: string
  brand: string
  model: string
  year: string
}

export function ConfiguratorHeader({ logo, brand, model, year }: ConfiguratorHeaderProps) {
  return (
    <Box
      sx={{
        position: "absolute",
        top: 24,
        left: 24,
        zIndex: 10,
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        bgcolor: "rgba(255, 255, 255, 0.8)",
        backdropFilter: "blur(12px)",
        borderRadius: "100px", // Pill shape
        p: 1,
        pr: 3,
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        transition: "all 0.3s ease",
        "&:hover": {
          bgcolor: "rgba(255, 255, 255, 0.95)",
          transform: "translateY(1px)",
          boxShadow: "0 6px 24px rgba(0,0,0,0.12)",
        },
      }}
    >
      {/* Brand Logo - Compact Circle */}
      <Box
        sx={{
          width: 42,
          height: 42,
          bgcolor: "white",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          overflow: "hidden",
        }}
      >
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logo}
            alt={brand}
            style={{ width: "80%", height: "80%", objectFit: "contain" }}
          />
        ) : (
          <Typography variant="caption" fontWeight={800} sx={{ lineHeight: 1 }}>
            {brand.slice(0, 1)}
          </Typography>
        )}
      </Box>

      {/* Vehicle Info - Compact Text */}
      <Box>
        <Typography variant="subtitle2" fontWeight={800} sx={{ lineHeight: 1.1, fontSize: 13 }}>
          {brand} {model}
        </Typography>
        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ fontSize: 11 }}>
          {year} Model
        </Typography>
      </Box>
    </Box>
  )
}
