"use client"

import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew"
import { AppBar, Button, Toolbar } from "@mui/material"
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

    if (globalThis.window !== undefined && globalThis.window.history.length > 1) {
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
        bgcolor: { xs: "rgba(255,255,255,0.98)", md: "rgba(255,255,255,0.95)" },
        backdropFilter: { xs: "blur(20px)", md: "blur(16px)" },
        color: "text.primary",
      }}
    >
      <Toolbar
        sx={{
          minHeight: { xs: 54, sm: 56 },
          px: { xs: 1.25, sm: 3, lg: 5 },
          display: "flex",
          alignItems: "center",
        }}
      >
        <Button
          variant="outlined"
          startIcon={<ArrowBackIosNewIcon sx={{ fontSize: "11px !important" }} />}
          onClick={handleBack}
          size="small"
          sx={{
            minWidth: 0,
            px: { xs: 1, sm: 1.75 },
            py: { xs: 0.55, sm: 0.6 },
            fontSize: { xs: "0.76rem", sm: "0.82rem" },
            fontWeight: 600,
            borderRadius: { xs: 1.5, sm: 2 },
            border: "1px solid",
            borderColor: "grey.300",
            color: "text.primary",
            bgcolor: { xs: "rgba(0,0,0,0.03)", sm: "transparent" },
            "&:hover": {
              borderColor: "grey.500",
              bgcolor: "grey.50",
              border: "1px solid",
            },
          }}
        >
          Back
        </Button>
      </Toolbar>
    </AppBar>
  )
})
