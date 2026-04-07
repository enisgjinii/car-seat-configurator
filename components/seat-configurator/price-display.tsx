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
        bgcolor: "rgba(255, 255, 255, 0.92)",
        backdropFilter: "blur(12px)",
        borderRadius: { xs: 2.5, md: 3.5 },
        p: 0.4,
        boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
        display: "flex",
        alignItems: "center",
        gap: 0.4,
        justifyContent: "space-between",
        width: { xs: "100%", sm: "auto" },
        maxWidth: "100%",
        flexShrink: 0,
      }}
    >
      {onViewAR && (
        <Tooltip title="View in AR" arrow>
          <IconButton
            onClick={onViewAR}
            sx={{
              minHeight: { xs: 34, md: 40 },
              minWidth: { xs: 34, md: 40 },
              borderRadius: 2.5,
              bgcolor: "rgba(0, 0, 0, 0.04)",
              transition: "all 0.15s ease",
              "&:hover": {
                bgcolor: "rgba(0, 0, 0, 0.08)",
                transform: "scale(1.05)",
              },
            }}
          >
            <ViewInArIcon sx={{ fontSize: { xs: 16, sm: 18, md: 24 } }} />
          </IconButton>
        </Tooltip>
      )}

      {/* Save preset button */}
      {onSavePreset && (
        <Tooltip title={saved ? "Saved!" : "Save preset"} arrow>
          <IconButton
            onClick={handleSave}
            sx={{
              minHeight: { xs: 34, md: 40 },
              minWidth: { xs: 34, md: 40 },
              borderRadius: 2.5,
              bgcolor: saved ? "rgba(76,175,80,0.12)" : "rgba(0, 0, 0, 0.04)",
              color: saved ? "success.main" : "text.secondary",
              transition: "all 0.2s ease",
              "&:hover": {
                bgcolor: saved ? "rgba(76,175,80,0.18)" : "rgba(0, 0, 0, 0.08)",
                transform: "scale(1.05)",
              },
            }}
          >
            {saved ? (
              <BookmarkAddedIcon sx={{ fontSize: { xs: 16, sm: 18, md: 22 } }} />
            ) : (
              <BookmarkBorderIcon sx={{ fontSize: { xs: 16, sm: 18, md: 22 } }} />
            )}
          </IconButton>
        </Tooltip>
      )}

      {/* View saved presets */}
      {onViewPresets && (
        <Tooltip title="View saved presets" arrow>
          <IconButton
            onClick={onViewPresets}
            sx={{
              minHeight: { xs: 34, md: 40 },
              minWidth: { xs: 34, md: 40 },
              borderRadius: 2.5,
              bgcolor: "rgba(0, 0, 0, 0.04)",
              transition: "all 0.15s ease",
              "&:hover": {
                bgcolor: "rgba(0, 0, 0, 0.08)",
                transform: "scale(1.05)",
              },
            }}
          >
            <FolderOpenIcon sx={{ fontSize: { xs: 16, sm: 18, md: 22 } }} />
          </IconButton>
        </Tooltip>
      )}

      <Box
        sx={{
          minHeight: { xs: 34, md: 40 },
          borderRadius: 2.5,
          px: { xs: 0.75, sm: 1.25, lg: 2.5 },
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          whiteSpace: "nowrap",
          minWidth: 0,
          flex: { xs: 1, sm: "initial" },
        }}
      >
        <Typography
          variant="caption"
          color="text.secondary"
          fontWeight={600}
          sx={{
            textTransform: "none",
            fontSize: { xs: "0.65rem", sm: "0.75rem", lg: "0.85rem" },
            display: { xs: "none", sm: "block" },
          }}
        >
          TOTAL
        </Typography>
        <Typography
          variant="body1"
          fontWeight={700}
          color="black"
          sx={{ fontSize: { xs: "0.78rem", sm: "0.82rem", lg: "0.9rem" } }}
        >
          ${price.toLocaleString()}
        </Typography>
      </Box>

      <Button
        variant="contained"
        endIcon={<ShoppingCartIcon sx={{ fontSize: { xs: 14, sm: 16, md: 20 } }} />}
        onClick={onBuyNow}
        sx={{
          minHeight: { xs: 34, md: 40 },
          borderRadius: 2.5,
          textTransform: "none",
          fontWeight: 700,
          fontSize: { xs: "0.7rem", sm: "0.78rem", lg: "0.88rem" },
          px: { xs: 1.25, sm: 1.75, lg: 2.5 },
          bgcolor: "black",
          color: "white",
          whiteSpace: "nowrap",
          flexShrink: 0,
          transition: "all 0.15s ease",
          "&:hover": {
            bgcolor: "#222",
          },
        }}
      >
        Buy Now
      </Button>
    </Box>
  )
})
