"use client"

import { Box, Button, CircularProgress, Typography } from "@mui/material"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

import { ActionSidebar } from "./_components/ActionSidebar"
import { CheckoutHeader } from "./_components/CheckoutHeader"
import { MaterialSelections } from "./_components/MaterialSelections"
import { PreviewSection } from "./_components/PreviewSection"
import type { ItemDetails } from "./_components/types"
import { VehicleInfoTable } from "./_components/VehicleInfoTable"

const BG = "#f9f8f6"

export default function CheckoutPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<ItemDetails | null>(null)

  useEffect(() => {
    const stored = sessionStorage.getItem("checkoutData")
    if (stored) {
      try {
        setData(JSON.parse(stored))
      } catch {
        setError("Invalid checkout data found.")
      }
    } else {
      setError("No configuration found. Please start over.")
    }
    setLoading(false)
  }, [])

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: BG,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress sx={{ color: "#1a1a1a" }} />
      </Box>
    )
  }

  if (error || !data) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: BG,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
          px: 3,
        }}
      >
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            border: "2px solid #e0e0e0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography sx={{ fontSize: 24 }}>⚠</Typography>
        </Box>
        <Typography
          variant="h5"
          fontWeight={700}
          sx={{ color: "#1a1a1a", textAlign: "center", letterSpacing: "0.02em" }}
        >
          {error || "Something went wrong."}
        </Typography>
        <Typography
          variant="body2"
          sx={{ color: "#888", textAlign: "center", maxWidth: 360, lineHeight: 1.7 }}
        >
          Return to the configurator and create your seat setup again.
        </Typography>
        <Button
          onClick={() => router.push("/")}
          sx={{
            mt: 1,
            px: 4,
            py: 1.25,
            bgcolor: "#1a1a1a",
            color: "#fff",
            fontWeight: 700,
            borderRadius: "2px",
            textTransform: "none",
            letterSpacing: "0.08em",
            fontSize: "0.85rem",
            "&:hover": { bgcolor: "#333" },
          }}
        >
          RETURN TO CONFIGURATOR
        </Button>
      </Box>
    )
  }

  const {
    vehicleInfo,
    totalPrice,
    seatPreviewImages,
    appliedMaterials,
    seatSelection,
    partColors,
  } = data

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: BG, display: "flex", flexDirection: "column" }}>
      {/* ── Header ── */}
      <CheckoutHeader />

      {/* ── Body ── */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: { xs: "column", lg: "row" },
          overflow: { lg: "hidden" },
          height: { lg: "calc(100vh - 64px)" },
        }}
      >
        {/* LEFT — Preview */}
        <Box
          sx={{
            flex: { lg: "0 0 60%" },
            minHeight: { xs: 320, lg: "auto" },
            borderRight: { lg: "1px solid #e8e7e3" },
            display: "flex",
            flexDirection: "column",
          }}
        >
          <PreviewSection partColors={partColors} />
        </Box>

        {/* RIGHT — Details + Order */}
        <Box
          sx={{
            flex: { lg: "0 0 40%" },
            display: "flex",
            flexDirection: "column",
            overflowY: { lg: "auto" },
            bgcolor: "#ffffff",
            "&::-webkit-scrollbar": { width: 4 },
            "&::-webkit-scrollbar-thumb": { bgcolor: "#d0cfc9" },
          }}
        >
          <VehicleInfoTable vehicleInfo={vehicleInfo} seatSelection={seatSelection} />
          <MaterialSelections
            partColors={partColors}
            appliedMaterials={appliedMaterials}
            seatPreviewImages={seatPreviewImages}
          />
          <ActionSidebar totalPrice={totalPrice} />
        </Box>
      </Box>
    </Box>
  )
}
