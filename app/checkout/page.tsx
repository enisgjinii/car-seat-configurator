"use client"

import { Box, Button, CircularProgress, Grid, Typography } from "@mui/material"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

import { ActionSidebar } from "./_components/ActionSidebar"
import { CheckoutHeader } from "./_components/CheckoutHeader"
import { MaterialSelections } from "./_components/MaterialSelections"
import { PreviewSection } from "./_components/PreviewSection"
import type { ItemDetails } from "./_components/types"
import { VehicleInfoTable } from "./_components/VehicleInfoTable"

/**
 * Checkout Page - Dashboard Redesign
 *
 * Implements a high-density "dashboard" view showing all configuration details at once.
 * Refactored to use sub-components for better maintainability.
 */

export default function CheckoutPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<ItemDetails | null>(null)

  useEffect(() => {
    const stored = sessionStorage.getItem("checkoutData")
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setData(parsed)
      } catch (error_) {
        console.error("Failed to parse checkout data", error_)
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
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          bgcolor: "#000",
          color: "white",
        }}
      >
        <CircularProgress sx={{ color: "white" }} />
      </Box>
    )
  }

  if (error || !data) {
    return (
      <Box
        sx={{
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 2,
          bgcolor: "#000",
          color: "white",
        }}
      >
        <Typography variant="h6" color="error">
          {error || "Something went wrong."}
        </Typography>
        <Button
          variant="contained"
          onClick={() => router.push("/")}
          sx={{ bgcolor: "white", color: "black", "&:hover": { bgcolor: "grey.200" } }}
        >
          Return to Configurator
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
    <Box
      sx={{
        height: "100vh", // Fixed height
        width: "100vw", // Full width
        bgcolor: "black",
        p: { xs: 2, lg: 4 },
        display: "flex",
        flexDirection: "column",
        overflow: "hidden", // No window scroll
      }}
    >
      <CheckoutHeader />

      {/* Main Dashboard Grid */}
      <Grid
        container
        sx={{
          flex: 1,
          height: "calc(100% - 60px)", // Subtract header space
          border: "1px solid #333",
          borderRadius: 1,
          overflow: "hidden",
        }}
      >
        {/* COLUMN 1: VEHICLE INFORMATION */}
        <Grid item xs={12} md={6} lg={3} sx={{ height: "100%" }}>
          <VehicleInfoTable vehicleInfo={vehicleInfo} seatSelection={seatSelection} />
        </Grid>

        {/* COLUMN 2: MATERIAL SELECTIONS */}
        <Grid item xs={12} md={6} lg={3} sx={{ height: "100%" }}>
          <MaterialSelections partColors={partColors} appliedMaterials={appliedMaterials} />
        </Grid>

        {/* COLUMN 3: 3D PREVIEW */}
        <Grid item xs={12} md={12} lg={4} sx={{ height: "100%" }}>
          <PreviewSection seatPreviewImages={seatPreviewImages} />
        </Grid>

        {/* COLUMN 4: ACTIONS SIDEBAR */}
        <Grid item xs={12} md={12} lg={2} sx={{ height: "100%" }}>
          <ActionSidebar totalPrice={totalPrice} />
        </Grid>
      </Grid>
    </Box>
  )
}
