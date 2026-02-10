"use client"

import ShoppingCartIcon from "@mui/icons-material/ShoppingCart"
import { Box, Button, Typography } from "@mui/material"
import { motion } from "framer-motion"

interface PriceDisplayProps {
  price: number
  onBuyNow: () => void
}

export function PriceDisplay({ price, onBuyNow }: PriceDisplayProps) {
  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      sx={{
        position: "absolute",
        top: 30,
        right: 30,
        zIndex: 10,
        bgcolor: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(10px)",
        borderRadius: 3,
        p: 2,
        boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
        display: "flex",
        alignItems: "center",
        gap: 3,
      }}
    >
      <Box>
        <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">
          TOTAL PRICE
        </Typography>
        <Typography variant="h5" fontWeight={800} color="primary.main">
          ${price.toLocaleString()}
        </Typography>
      </Box>
      <Button
        variant="contained"
        size="large"
        endIcon={<ShoppingCartIcon />}
        onClick={onBuyNow}
        sx={{
          bgcolor: "black",
          color: "white",
          borderRadius: 2,
          px: 4,
          fontWeight: 700,
          "&:hover": {
            bgcolor: "#333",
            transform: "translateY(-1px)",
          },
        }}
      >
        Buy Now
      </Button>
    </Box>
  )
}
