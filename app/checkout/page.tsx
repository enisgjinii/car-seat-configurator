"use client"

import { Alert, Box, Button, CircularProgress, Snackbar, Typography } from "@mui/material"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useCallback, useEffect, useState } from "react"

import {
  CHECKOUT_SHARE_QUERY_PARAM,
  clearCheckoutDataFromSessionStorage,
  decodeCheckoutDataFromShare,
  encodeCheckoutDataForShare,
  getCheckoutShareUrl,
  readCheckoutDataFromSessionStorage,
  requestConfiguratorResumeFromCheckout,
  saveCheckoutDesignToLocalStorage,
  writeCheckoutDataToSessionStorage,
} from "@/lib/checkout-data"

import { CheckoutHeader } from "./_components/CheckoutHeader"
import { MaterialSelections } from "./_components/MaterialSelections"
import { PreviewSection } from "./_components/PreviewSection"
import type { ItemDetails } from "./_components/types"
import { VehicleInfoTable } from "./_components/VehicleInfoTable"

const BG = "#f9f8f6"

function CheckoutPageFallback() {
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

function CheckoutPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<ItemDetails | null>(null)
  const [snackbar, setSnackbar] = useState<{
    open: boolean
    severity: "success" | "info" | "error"
    message: string
  }>({ open: false, severity: "info", message: "" })

  /* eslint-disable react-hooks/set-state-in-effect -- checkout hydration intentionally syncs local component state from URL/session */
  useEffect(() => {
    const sharedConfig = searchParams.get(CHECKOUT_SHARE_QUERY_PARAM)

    if (sharedConfig) {
      const sharedData = decodeCheckoutDataFromShare(sharedConfig)
      if (sharedData) {
        setData(sharedData)
        setError(null)
        writeCheckoutDataToSessionStorage(sharedData)
      } else {
        setError("The shared design link is invalid or no longer available.")
      }
    } else {
      const storedData = readCheckoutDataFromSessionStorage()
      if (storedData) {
        setData(storedData)
        setError(null)
      } else {
        setError("No configuration found. Please start over.")
      }
    }

    setLoading(false)
  }, [searchParams])
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleStartNewDesign = useCallback(() => {
    clearCheckoutDataFromSessionStorage()
    router.push("/")
  }, [router])

  const handleBackToConfigurator = useCallback(() => {
    if (data) {
      writeCheckoutDataToSessionStorage(data)
      requestConfiguratorResumeFromCheckout()
    }
    router.push("/")
  }, [data, router])

  const handleSaveDesign = useCallback(() => {
    if (!data) return

    const savedDesign = saveCheckoutDesignToLocalStorage(data)
    if (!savedDesign) {
      setSnackbar({
        open: true,
        severity: "error",
        message: "Could not save this design. Please try again.",
      })
      return
    }

    setSnackbar({
      open: true,
      severity: "success",
      message: "Design saved successfully.",
    })
  }, [data])

  const handleSaveAndShare = useCallback(async () => {
    if (!data) return

    handleSaveDesign()
    const shareUrl = getCheckoutShareUrl(data)

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({
          title: "MySeat Custom Design",
          text: "Check out my custom seat setup.",
          url: shareUrl,
        })
        setSnackbar({
          open: true,
          severity: "success",
          message: "Design saved and shared successfully.",
        })
        return
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl)
        setSnackbar({
          open: true,
          severity: "success",
          message: "Design saved and share link copied to clipboard.",
        })
        return
      }

      globalThis.prompt("Copy this design link", shareUrl)
      setSnackbar({
        open: true,
        severity: "info",
        message: "Design saved. Copy the link from the prompt dialog.",
      })
    } catch (error_) {
      if (error_ instanceof DOMException && error_.name === "AbortError") {
        setSnackbar({
          open: true,
          severity: "info",
          message: "Sharing canceled.",
        })
        return
      }

      setSnackbar({
        open: true,
        severity: "error",
        message: "Could not share this design. Please try again.",
      })
    }
  }, [data, handleSaveDesign])

  const handleBuyNow = useCallback(() => {
    if (!data) return

    const checkoutUrl = new URL("https://myseat.com/checkout")
    checkoutUrl.searchParams.set(CHECKOUT_SHARE_QUERY_PARAM, encodeCheckoutDataForShare(data))

    const opened = globalThis.open(checkoutUrl.toString(), "_blank", "noopener,noreferrer")
    if (!opened) {
      globalThis.location.assign(checkoutUrl.toString())
    }
  }, [data])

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
          onClick={handleStartNewDesign}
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
    headrestDecalSettings,
  } = data

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: BG, display: "flex", flexDirection: "column" }}>
      {/* ── Header ── */}
      <CheckoutHeader onBack={handleBackToConfigurator} />

      {/* ── Kanban Layout (4 Columns) ── */}
      <Box
        sx={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "repeat(2, 1fr)",
            xl: "repeat(4, 1fr)",
          },
          gap: { xs: 1.25, md: 1.75, xl: 2 },
          p: { xs: 1.25, sm: 1.5, md: 2 },
          overflow: "auto",
        }}
      >
        {/* Column 1: Vehicle Information */}
        <Box
          sx={{
            bgcolor: "white",
            borderRadius: 2,
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            p: { xs: 1.5, sm: 2, md: 2.25 },
            display: "flex",
            flexDirection: "column",
            gap: 1.2,
          }}
        >
          <Typography
            sx={{
              fontSize: "0.75rem",
              letterSpacing: "0.15em",
              color: "#1a1a1a",
              fontWeight: 700,
              textTransform: "uppercase",
              mb: 0.6,
            }}
          >
            Your Vehicle Information
          </Typography>

          <VehicleInfoTable vehicleInfo={vehicleInfo} seatSelection={seatSelection} />
        </Box>

        {/* Column 2: Material Choices */}
        <Box
          sx={{
            bgcolor: "white",
            borderRadius: 2,
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            p: { xs: 1.5, sm: 2, md: 2.25 },
            display: "flex",
            flexDirection: "column",
            gap: 1.2,
          }}
        >
          <Typography
            sx={{
              fontSize: "0.75rem",
              letterSpacing: "0.15em",
              color: "#1a1a1a",
              fontWeight: 700,
              textTransform: "uppercase",
              mb: 0.6,
            }}
          >
            Your Material Choices
          </Typography>

          <MaterialSelections
            partColors={partColors}
            appliedMaterials={appliedMaterials}
            seatPreviewImages={seatPreviewImages}
          />
        </Box>

        {/* Column 3: 3D Preview & Screenshots */}
        <Box
          sx={{
            bgcolor: "white",
            borderRadius: 2,
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            p: { xs: 1.5, sm: 2, md: 2.25 },
            display: "flex",
            flexDirection: "column",
            gap: 1.2,
          }}
        >
          <Typography
            sx={{
              fontSize: "0.75rem",
              letterSpacing: "0.15em",
              color: "#1a1a1a",
              fontWeight: 700,
              textTransform: "uppercase",
              mb: 0.6,
            }}
          >
            3D Preview & Shots
          </Typography>

          <PreviewSection partColors={partColors} headrestDecalSettings={headrestDecalSettings} />

          {/* Screenshots Grid */}
          {(() => {
            const validShots = (seatPreviewImages ?? []).filter((img) => img && img.length > 10)
            return validShots.length > 0 ? (
              <Box sx={{ mt: 2 }}>
                <Typography
                  sx={{
                    fontSize: "0.65rem",
                    letterSpacing: "0.12em",
                    color: "#aaa",
                    textTransform: "uppercase",
                    mb: 1,
                    fontWeight: 600,
                  }}
                >
                  Canvas Shots
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 1fr)",
                    gap: 0.75,
                  }}
                >
                  {validShots.slice(0, 4).map((img, i) => (
                    <Box
                      key={i}
                      component="img"
                      src={img}
                      alt={`Shot ${i + 1}`}
                      sx={{
                        width: "100%",
                        aspectRatio: "16/9",
                        objectFit: "cover",
                        borderRadius: 1,
                        border: "1px solid #e8e7e3",
                      }}
                    />
                  ))}
                </Box>
              </Box>
            ) : null
          })()}
        </Box>

        {/* Column 4: Actions */}
        <Box
          sx={{
            bgcolor: "white",
            borderRadius: 2,
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            p: { xs: 1.5, sm: 2, md: 2.25 },
            display: "flex",
            flexDirection: "column",
            gap: 1.75,
          }}
        >
          {/* Logo */}
          <Box sx={{ display: "flex", justifyContent: "center", mb: 1 }}>
            <Box
              component="img"
              src="/logo.jpg"
              alt="MySeat"
              sx={{ height: { xs: 38, md: 46 }, objectFit: "contain" }}
            />
          </Box>

          {/* Action Buttons */}
          <Button
            fullWidth
            onClick={handleStartNewDesign}
            sx={{
              bgcolor: "white",
              color: "#1a1a1a",
              border: "1px solid #e8e7e3",
              fontWeight: 600,
              fontSize: { xs: "0.76rem", md: "0.8rem" },
              letterSpacing: "0.08em",
              textTransform: "none",
              borderRadius: 2,
              py: { xs: 1.2, md: 1.5 },
              "&:hover": { bgcolor: "#f5f5f5", borderColor: "#ccc" },
            }}
          >
            Start a New Design
          </Button>

          <Button
            fullWidth
            onClick={handleSaveDesign}
            sx={{
              bgcolor: "white",
              color: "#1a1a1a",
              border: "1px solid #e8e7e3",
              fontWeight: 600,
              fontSize: { xs: "0.76rem", md: "0.8rem" },
              letterSpacing: "0.08em",
              textTransform: "none",
              borderRadius: 2,
              py: { xs: 1.2, md: 1.5 },
              "&:hover": { bgcolor: "#f5f5f5", borderColor: "#ccc" },
            }}
          >
            Save Design
          </Button>

          <Button
            fullWidth
            onClick={handleSaveAndShare}
            sx={{
              bgcolor: "white",
              color: "#1a1a1a",
              border: "1px solid #e8e7e3",
              fontWeight: 600,
              fontSize: { xs: "0.76rem", md: "0.8rem" },
              letterSpacing: "0.08em",
              textTransform: "none",
              borderRadius: 2,
              py: { xs: 1.2, md: 1.5 },
              "&:hover": { bgcolor: "#f5f5f5", borderColor: "#ccc" },
            }}
          >
            Share Design
          </Button>

          {/* Price & Buy Now */}
          <Box
            sx={{
              mt: 2,
              pt: 2.5,
              borderTop: "1px solid #e8e7e3",
            }}
          >
            <Typography
              sx={{
                fontSize: "0.65rem",
                letterSpacing: "0.12em",
                color: "#aaa",
                textTransform: "uppercase",
                mb: 0.75,
              }}
            >
              Total Price
            </Typography>
            <Typography
              sx={{
                fontSize: { xs: "1.7rem", md: "2rem" },
                fontWeight: 700,
                color: "#1a1a1a",
                lineHeight: 1,
                letterSpacing: "-0.02em",
                mb: 2,
              }}
            >
              ${totalPrice.toLocaleString()}
            </Typography>

            <Button
              fullWidth
              onClick={handleBuyNow}
              sx={{
                bgcolor: "#1a1a1a",
                color: "#fff",
                fontWeight: 700,
                fontSize: { xs: "0.8rem", md: "0.85rem" },
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                borderRadius: 2,
                py: { xs: 1.35, md: 1.75 },
                "&:hover": { bgcolor: "#333" },
              }}
            >
              Buy Now
            </Button>
          </Box>

          {/* Disclaimer */}
          <Box
            sx={{
              mt: 1,
              p: 2,
              bgcolor: "#f9f8f6",
              borderRadius: 1,
              border: "1px solid #e8e7e3",
            }}
          >
            <Typography
              sx={{
                fontSize: "0.7rem",
                color: "#888",
                lineHeight: 1.6,
                fontStyle: "italic",
              }}
            >
              <strong>Note:</strong> Final product colours and design details may vary slightly
              depending on vehicle make and seat style.
            </Typography>
          </Box>
        </Box>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={snackbar.severity}
          sx={{ width: "100%" }}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutPageFallback />}>
      <CheckoutPageContent />
    </Suspense>
  )
}
