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
        position: "sticky",
        top: 0,
        zIndex: 20,
        px: { xs: 1.5, sm: 2.5, md: 4 },
        py: 1.25,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: "1px solid rgba(33, 28, 20, 0.08)",
        bgcolor: "rgba(248, 245, 239, 0.88)",
        backdropFilter: "blur(14px)",
        flexShrink: 0,
      }}
    >
      <Button
        startIcon={<ArrowBackIosNewIcon sx={{ fontSize: "14px !important" }} />}
        onClick={handleBack}
        sx={{
          color: "#776f63",
          textTransform: "none",
          fontSize: "0.78rem",
          letterSpacing: "0.08em",
          px: 1.2,
          py: 0.85,
          borderRadius: 999,
          minWidth: 0,
          "&:hover": { color: "#171411", bgcolor: "rgba(23,20,17,0.05)" },
        }}
      >
        BACK
      </Button>

      <Typography
        sx={{
          color: "#171411",
          fontWeight: 800,
          fontSize: { xs: "0.76rem", sm: "0.82rem" },
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          textAlign: "center",
        }}
      >
        Configuration Summary
      </Typography>

      <Typography
        sx={{
          color: "#8c8273",
          fontSize: "0.68rem",
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          fontWeight: 800,
          display: { xs: "none", sm: "block" },
        }}
      >
        Seat Studio
      </Typography>
    </Box>
  )
}
