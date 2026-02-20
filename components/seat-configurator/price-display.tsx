"use client"

import ShoppingCartIcon from "@mui/icons-material/ShoppingCart"
import { Box, Button, Typography } from "@mui/material"

interface PriceDisplayProps {
  price: number
  onBuyNow: () => void
}

export function PriceDisplay({ price, onBuyNow }: PriceDisplayProps) {
  return (
    <Box
      sx={{
        bgcolor: "rgba(255, 255, 255, 0.9)",
        backdropFilter: "blur(10px)",
        borderRadius: 4,
        p: 0.5,
        boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
        display: "flex",
        alignItems: "center",
        gap: 0.5,
      }}
    >
      {/* Price Display - styled like a tab */}
      <Box
        sx={{
          minHeight: 40,
          borderRadius: 3,
          px: 3,
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Typography
          variant="caption"
          color="text.secondary"
          fontWeight={600}
          fontSize="0.9rem"
          sx={{ textTransform: "none" }}
        >
          TOTAL PRICE
        </Typography>
        <Typography variant="body1" fontWeight={600} color="black" fontSize="0.9rem">
          ${price.toLocaleString()}
        </Typography>
      </Box>

      {/* Buy Now Button - styled like a selected tab */}
      <Button
        variant="contained"
        endIcon={<ShoppingCartIcon />}
        onClick={onBuyNow}
        sx={{
          minHeight: 40,
          borderRadius: 3,
          textTransform: "none",
          fontWeight: 600,
          fontSize: "0.9rem",
          px: 3,
          bgcolor: "black",
          color: "white",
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
