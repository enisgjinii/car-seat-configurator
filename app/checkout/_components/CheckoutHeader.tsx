"use client"

import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew"
import { AppBar, Box, Button, Toolbar, Typography } from "@mui/material"
import { useRouter } from "next/navigation"
import { memo, useCallback } from "react"

interface CheckoutHeaderProps {
  onBack?: () => void
}

export const CheckoutHeader = memo(function CheckoutHeader({ onBack }: CheckoutHeaderProps) {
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
    <AppBar
      position="sticky"
      color="transparent"
      elevation={0}
      sx={{
        zIndex: 20,
        borderBottom: "1px solid",
        borderColor: "divider",
        bgcolor: "rgba(255,255,255,0.92)",
        backdropFilter: "blur(12px)",
        color: "text.primary",
      }}
    >
      <Toolbar
        sx={{
          minHeight: { xs: 52, sm: 60, md: 64 },
          px: { xs: 1, sm: 2, lg: 4 },
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
        }}
      >
        <Button
          variant="text"
          startIcon={<ArrowBackIosNewIcon sx={{ fontSize: "13px !important" }} />}
          onClick={handleBack}
          sx={{
            minWidth: 0,
            px: { xs: 0.75, sm: 1 },
            py: 0.75,
            fontSize: { xs: "0.78rem", sm: "0.85rem" },
          }}
        >
          Back
        </Button>

        <Typography
          sx={{
            fontWeight: 800,
            fontSize: { xs: "0.82rem", sm: "0.92rem", md: "0.95rem" },
            textAlign: "center",
          }}
        >
          Configuration Summary
        </Typography>

        <Box sx={{ minWidth: { xs: 40, sm: 60 }, display: "flex", justifyContent: "flex-end" }}>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              display: { xs: "none", sm: "block" },
              fontSize: "0.72rem",
              letterSpacing: "0.06em",
            }}
          >
            Seat Studio
          </Typography>
        </Box>
      </Toolbar>
    </AppBar>
  )
})
