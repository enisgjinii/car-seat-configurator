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

    // Use browser history if available, otherwise fall back to home
    if (typeof window !== "undefined" && window.history.length > 1) {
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
        bgcolor: "rgba(255,255,255,0.95)",
        backdropFilter: "blur(16px)",
        color: "text.primary",
      }}
    >
      <Toolbar
        sx={{
          minHeight: { xs: 56, sm: 64 },
          px: { xs: 2, sm: 3, lg: 5 },
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
        }}
      >
        <Button
          variant="outlined"
          startIcon={<ArrowBackIosNewIcon sx={{ fontSize: "11px !important" }} />}
          onClick={handleBack}
          size="small"
          sx={{
            minWidth: 0,
            px: { xs: 1.25, sm: 1.75 },
            py: 0.6,
            fontSize: { xs: "0.76rem", sm: "0.82rem" },
            fontWeight: 600,
            borderRadius: 2,
            border: "1.5px solid",
            borderColor: "grey.300",
            color: "text.primary",
            bgcolor: "transparent",
            "&:hover": {
              borderColor: "grey.500",
              bgcolor: "grey.50",
              border: "1.5px solid",
            },
          }}
        >
          Back
        </Button>

        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Typography
            sx={{
              fontWeight: 800,
              fontSize: { xs: "0.85rem", sm: "0.95rem", md: "1rem" },
              letterSpacing: "-0.01em",
              lineHeight: 1.2,
            }}
          >
            Configuration Summary
          </Typography>
          <Typography
            variant="caption"
            color="text.disabled"
            sx={{
              fontSize: "0.62rem",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              display: { xs: "none", sm: "block" },
            }}
          >
            Seat Studio
          </Typography>
        </Box>

        <Box sx={{ minWidth: { xs: 72, sm: 90 }, display: "flex", justifyContent: "flex-end" }}>
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              bgcolor: "success.main",
              boxShadow: "0 0 0 3px rgba(76,175,80,0.15)",
            }}
          />
        </Box>
      </Toolbar>
    </AppBar>
  )
})
