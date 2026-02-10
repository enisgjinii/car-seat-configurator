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
        top: 20,
        left: 20,
        zIndex: 10,
        display: "flex",
        flexDirection: "column",
        gap: 1,
      }}
    >
      {/* Brand Logo */}
      <Box
        sx={{
          width: 80,
          height: 80,
          bgcolor: "white",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
          p: 1,
        }}
      >
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logo}
            alt={brand}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        ) : (
          <Typography variant="caption" fontWeight={700}>
            {brand}
          </Typography>
        )}
      </Box>

      {/* Vehicle Info */}
      <Box
        sx={{
          bgcolor: "rgba(255, 255, 255, 0.9)",
          backdropFilter: "blur(10px)",
          borderRadius: 2,
          p: 1.5,
          boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
        }}
      >
        <Typography variant="subtitle2" fontWeight={800} sx={{ lineHeight: 1 }}>
          {brand} {model}
        </Typography>
        <Typography variant="caption" color="text.secondary" fontWeight={500}>
          {year}
        </Typography>
      </Box>
    </Box>
  )
}
