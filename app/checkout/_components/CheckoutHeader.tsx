"use client"

import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew"
import { Box, Button, Typography } from "@mui/material"
import { useRouter } from "next/navigation"
import { useCallback } from "react"

interface CheckoutHeaderProps {
  onBack?: () => void
}

export function CheckoutHeader({ onBack }: CheckoutHeaderProps) {
  const router = useRouter()

  const handleBack = useCallback(() => {
    if (onBack) {
      onBack()
      return
    }

    if (globalThis.history.length > 1) {
      router.back()
      return
    }

    router.push("/")
  }, [onBack, router])

  return (
    <Box
      sx={{
        height: 64,
        px: { xs: 2, md: 4 },
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: "1px solid #e8e7e3",
        bgcolor: "#ffffff",
        flexShrink: 0,
      }}
    >
      {/* Back */}
      <Button
        startIcon={<ArrowBackIosNewIcon sx={{ fontSize: "14px !important" }} />}
        onClick={handleBack}
        sx={{
          color: "#aaa",
          textTransform: "none",
          fontSize: "0.8rem",
          letterSpacing: "0.06em",
          p: 0,
          "&:hover": { color: "#1a1a1a", bgcolor: "transparent" },
        }}
      >
        BACK
      </Button>

      {/* Title */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <Typography
          sx={{
            color: "#1a1a1a",
            fontWeight: 600,
            fontSize: "0.82rem",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          Configuration Summary
        </Typography>
      </Box>

      {/* Brand mark */}
      <Typography
        sx={{
          color: "#bbb",
          fontSize: "0.72rem",
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          fontWeight: 700,
          display: { xs: "none", sm: "block" },
        }}
      >
        Seat Studio
      </Typography>
    </Box>
  )
}
