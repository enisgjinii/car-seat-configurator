"use client"

import ShoppingCartIcon from "@mui/icons-material/ShoppingCart"
import ViewInArIcon from "@mui/icons-material/ViewInAr"
import { Box, Button, IconButton, Tooltip, Typography } from "@mui/material"

interface PriceDisplayProps {
  price: number
  onBuyNow: () => void
  onViewAR?: () => void
}

export function PriceDisplay({ price, onBuyNow, onViewAR }: PriceDisplayProps) {
  return (
    <Box
      sx={{
        bgcolor: "rgba(255, 255, 255, 0.9)",
        backdropFilter: "blur(10px)",
        borderRadius: { xs: 3, md: 4 },
        p: 0.5,
        boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
        display: "flex",
        alignItems: "center",
        gap: 0.5,
        justifyContent: "space-between",
        width: { xs: "100%", sm: "auto" },
        maxWidth: "100%",
        flexShrink: 0,
      }}
    >
      {/* AR Button */}
      {onViewAR && (
        <Tooltip title="View in AR" arrow>
          <IconButton
            onClick={onViewAR}
            sx={{
              minHeight: { xs: 36, md: 40 },
              minWidth: { xs: 36, md: 40 },
              borderRadius: 3,
              bgcolor: "rgba(0, 0, 0, 0.05)",
              transition: "all 0.2s",
              "&:hover": {
                bgcolor: "rgba(0, 0, 0, 0.1)",
                transform: "scale(1.05)",
              },
            }}
          >
            <ViewInArIcon sx={{ fontSize: { xs: 18, md: 24 } }} />
          </IconButton>
        </Tooltip>
      )}

      {/* Price Display - styled like a tab */}
      <Box
        sx={{
          minHeight: { xs: 36, md: 40 },
          borderRadius: 3,
          px: { xs: 0.75, sm: 1.5, lg: 3 },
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
            fontSize: { xs: "0.7rem", sm: "0.8rem", lg: "0.9rem" },
            display: { xs: "none", sm: "block" },
          }}
        >
          TOTAL PRICE
        </Typography>
        <Typography
          variant="body1"
          fontWeight={600}
          color="black"
          sx={{ fontSize: { xs: "0.8rem", sm: "0.85rem", lg: "0.9rem" } }}
        >
          ${price.toLocaleString()}
        </Typography>
      </Box>

      {/* Buy Now Button - styled like a selected tab */}
      <Button
        variant="contained"
        endIcon={<ShoppingCartIcon sx={{ fontSize: { xs: 16, md: 20 } }} />}
        onClick={onBuyNow}
        sx={{
          minHeight: { xs: 36, md: 40 },
          borderRadius: 3,
          textTransform: "none",
          fontWeight: 600,
          fontSize: { xs: "0.75rem", sm: "0.8rem", lg: "0.9rem" },
          px: { xs: 1.5, sm: 2, lg: 3 },
          bgcolor: "black",
          color: "white",
          whiteSpace: "nowrap",
          flexShrink: 0,
          transition: "all 0.2s",
          "&:hover": {
            bgcolor: "#333",
          },
        }}
      >
        Buy Now
      </Button>
    </Box>
  )
}
