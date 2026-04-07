"use client"

import BookmarkAddedIcon from "@mui/icons-material/BookmarkAdded"
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder"
import FolderOpenIcon from "@mui/icons-material/FolderOpen"
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart"
import ViewInArIcon from "@mui/icons-material/ViewInAr"
import { Box, Button, IconButton, Tooltip, Typography } from "@mui/material"
import { memo, useState } from "react"

interface PriceDisplayProps {
  price: number
  onBuyNow: () => void
  onViewAR?: () => void
  onSavePreset?: () => void
  onViewPresets?: () => void
}

// Shared icon button style — consistent across all mobile controls
const iconBtnSx = {
  width: { xs: 32, sm: 34, md: 36 },
  height: { xs: 32, sm: 34, md: 36 },
  borderRadius: "8px",
  bgcolor: "rgba(0,0,0,0.05)",
  border: "1px solid rgba(0,0,0,0.07)",
  color: "text.secondary",
  flexShrink: 0,
  transition: "all 0.15s ease",
  "& svg": { fontSize: { xs: 15, sm: 16, md: 18 } },
  "&:hover": { bgcolor: "rgba(0,0,0,0.1)", color: "text.primary" },
  "&:active": { transform: "scale(0.93)" },
} as const

export const PriceDisplay = memo(function PriceDisplay({
  price,
  onBuyNow,
  onViewAR,
  onSavePreset,
  onViewPresets,
}: PriceDisplayProps) {
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    if (!onSavePreset) return
    onSavePreset()
    setSaved(true)
    setTimeout(() => setSaved(false), 2200)
  }

  return (
    <Box
      sx={{
        bgcolor: { xs: "rgba(0,0,0,0.04)", md: "rgba(255,255,255,0.92)" },
        backdropFilter: { xs: "none", md: "blur(12px)" },
        border: { xs: "1px solid rgba(0,0,0,0.07)", md: "none" },
        borderRadius: { xs: "10px", md: "14px" },
        px: { xs: 0.75, md: 0.4 },
        py: { xs: 0.5, md: 0.4 },
        boxShadow: { xs: "none", md: "0 4px 24px rgba(0,0,0,0.08)" },
        display: "flex",
        alignItems: "center",
        gap: { xs: 0.75, md: 0.4 },
        justifyContent: "space-between",
        width: { xs: "100%", md: "auto" },
        minWidth: { xs: 0, md: 300 },
        flexShrink: 0,
      }}
    >
      {/* Left: AR + total price */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, minWidth: 0, flex: 1 }}>
        {onViewAR && (
          <Tooltip title="View in AR" arrow>
            <IconButton onClick={onViewAR} size="small" sx={iconBtnSx}>
              <ViewInArIcon />
            </IconButton>
          </Tooltip>
        )}
        <Box>
          <Typography
            sx={{
              fontSize: { xs: "0.58rem", sm: "0.65rem" },
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              lineHeight: 1,
              color: "text.secondary",
            }}
          >
            Total
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: "0.88rem", sm: "0.92rem", lg: "0.95rem" },
              fontWeight: 700,
              lineHeight: 1.2,
              color: "text.primary",
            }}
          >
            ${price.toLocaleString()}
          </Typography>
        </Box>
      </Box>

      {/* Right: Save + Folder + divider + Buy Now — all one inline row */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flexShrink: 0 }}>
        {onSavePreset && (
          <Tooltip title={saved ? "Saved!" : "Save preset"} arrow>
            <IconButton
              onClick={handleSave}
              size="small"
              sx={{
                ...iconBtnSx,
                bgcolor: saved ? "rgba(76,175,80,0.1)" : "rgba(0,0,0,0.05)",
                border: saved ? "1px solid rgba(76,175,80,0.3)" : "1px solid rgba(0,0,0,0.07)",
                color: saved ? "success.main" : "text.secondary",
                "&:hover": {
                  bgcolor: saved ? "rgba(76,175,80,0.18)" : "rgba(0,0,0,0.1)",
                  color: saved ? "success.dark" : "text.primary",
                },
              }}
            >
              {saved ? <BookmarkAddedIcon /> : <BookmarkBorderIcon />}
            </IconButton>
          </Tooltip>
        )}
        {onViewPresets && (
          <Tooltip title="Saved presets" arrow>
            <IconButton onClick={onViewPresets} size="small" sx={iconBtnSx}>
              <FolderOpenIcon />
            </IconButton>
          </Tooltip>
        )}

        <Box sx={{ width: "1px", height: 20, bgcolor: "rgba(0,0,0,0.1)", flexShrink: 0 }} />

        <Button
          variant="contained"
          endIcon={<ShoppingCartIcon sx={{ fontSize: { xs: 14, sm: 15, md: 17 } }} />}
          onClick={onBuyNow}
          sx={{
            height: { xs: 32, md: 36 },
            borderRadius: "8px",
            textTransform: "none",
            fontWeight: 700,
            fontSize: { xs: "0.72rem", sm: "0.78rem", lg: "0.88rem" },
            px: { xs: 1.25, sm: 1.75, lg: 2.5 },
            bgcolor: "black",
            color: "white",
            whiteSpace: "nowrap",
            flexShrink: 0,
            boxShadow: "none",
            transition: "all 0.15s ease",
            "&:hover": { bgcolor: "#222", boxShadow: "none" },
            "&:active": { transform: "scale(0.97)" },
          }}
        >
          Buy Now
        </Button>
      </Box>
    </Box>
  )
})
