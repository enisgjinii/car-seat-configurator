"use client"

import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder"
import CallMadeIcon from "@mui/icons-material/CallMade"
import IosShareIcon from "@mui/icons-material/IosShare"
import RestartAltIcon from "@mui/icons-material/RestartAlt"
import { Alert, Box, Button, CircularProgress, Snackbar, Typography } from "@mui/material"
import { useRouter, useSearchParams } from "next/navigation"
import { type ReactNode, Suspense, useCallback, useEffect, useState } from "react"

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
const SHELL_BG =
  "radial-gradient(circle at top, rgba(250,245,235,0.96) 0%, rgba(246,243,237,1) 34%, rgba(241,238,232,1) 100%)"

function SectionFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box
      sx={{
        p: { xs: 1.2, md: 1.35 },
        borderRadius: 4,
        border: "1px solid rgba(33, 28, 20, 0.08)",
        bgcolor: "rgba(255,255,255,0.82)",
        boxShadow: "0 14px 32px rgba(44, 34, 18, 0.06)",
      }}
    >
      <Typography
        sx={{
          fontSize: "0.68rem",
          letterSpacing: "0.18em",
          color: "#8e7b5e",
          fontWeight: 800,
          textTransform: "uppercase",
          mb: 1,
        }}
      >
        {title}
      </Typography>
      {children}
    </Box>
  )
}

function CheckoutPageFallback() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: SHELL_BG,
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
          background: SHELL_BG,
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
        <Typography variant="h5" fontWeight={700} sx={{ color: "#1a1a1a", textAlign: "center" }}>
          {error || "Something went wrong."}
        </Typography>
        <Button
          onClick={handleStartNewDesign}
          sx={{
            px: 4,
            py: 1.25,
            bgcolor: "#1a1a1a",
            color: "#fff",
            fontWeight: 700,
            borderRadius: 2.5,
            textTransform: "none",
            "&:hover": { bgcolor: "#333" },
          }}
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
    headrestDecalSettings,
  } = data

  const validShots = (seatPreviewImages ?? []).filter((img) => img && img.length > 10)

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: SHELL_BG,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <CheckoutHeader onBack={handleBackToConfigurator} />

      <Box
        sx={{
          px: { xs: 1, sm: 1.25, md: 1.5 },
          py: { xs: 1, md: 1.2 },
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "320px minmax(0, 1fr)" },
          gap: 1,
          alignItems: "start",
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1, order: { xs: 2, lg: 1 } }}>
          <SectionFrame title="Build">
            <VehicleInfoTable vehicleInfo={vehicleInfo} seatSelection={seatSelection} />
          </SectionFrame>

          <SectionFrame title="Materials">
            <MaterialSelections
              partColors={partColors}
              appliedMaterials={appliedMaterials}
              seatPreviewImages={seatPreviewImages}
            />
          </SectionFrame>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1, order: { xs: 1, lg: 2 } }}>
          <Box
            sx={{
              p: { xs: 1.2, md: 1.35 },
              borderRadius: 4,
              border: "1px solid rgba(33, 28, 20, 0.08)",
              bgcolor: "rgba(255,255,255,0.82)",
              boxShadow: "0 14px 32px rgba(44, 34, 18, 0.06)",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: { xs: "flex-start", md: "center" },
                justifyContent: "space-between",
                gap: 1,
                flexWrap: "wrap",
                mb: 1,
              }}
            >
              <Box>
                <Typography
                  sx={{
                    fontSize: "0.68rem",
                    letterSpacing: "0.18em",
                    color: "#8e7b5e",
                    fontWeight: 800,
                    textTransform: "uppercase",
                  }}
                >
                  Preview
                </Typography>
                <Typography
                  sx={{
                    mt: 0.25,
                    fontSize: { xs: "1rem", md: "1.1rem" },
                    fontWeight: 800,
                    color: "#191511",
                  }}
                >
                  {vehicleInfo.brand} {vehicleInfo.model}
                </Typography>
              </Box>

              <Box
                sx={{
                  px: 1.1,
                  py: 0.8,
                  borderRadius: 3,
                  bgcolor: "#171411",
                  color: "#fff9f1",
                  minWidth: { xs: "100%", sm: 180 },
                }}
              >
                <Typography
                  sx={{
                    fontSize: "0.62rem",
                    letterSpacing: "0.16em",
                    opacity: 0.66,
                    textTransform: "uppercase",
                  }}
                >
                  Total
                </Typography>
                <Typography
                  sx={{
                    mt: 0.2,
                    fontSize: { xs: "1.35rem", md: "1.5rem" },
                    fontWeight: 900,
                    letterSpacing: "-0.03em",
                  }}
                >
                  ${totalPrice.toLocaleString()}
                </Typography>
              </Box>
            </Box>

            <PreviewSection partColors={partColors} headrestDecalSettings={headrestDecalSettings} />

            {validShots.length > 0 ? (
              <Box
                sx={{
                  mt: 0.9,
                  display: "grid",
                  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                  gap: 0.7,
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
                      height: { xs: 68, sm: 84, lg: 92 },
                      objectFit: "cover",
                      borderRadius: 2.5,
                      border: "1px solid rgba(33, 28, 20, 0.08)",
                      bgcolor: "#fcfaf7",
                    }}
                  />
                ))}
              </Box>
            ) : null}
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(4, minmax(0, 1fr))" },
              gap: 0.8,
            }}
          >
            <Button
              onClick={handleStartNewDesign}
              startIcon={<RestartAltIcon />}
              sx={{
                justifyContent: "flex-start",
                bgcolor: "rgba(255,255,255,0.82)",
                color: "#211d18",
                border: "1px solid rgba(33,28,20,0.08)",
                fontWeight: 700,
                textTransform: "none",
                borderRadius: 3,
                py: 1,
                "&:hover": { bgcolor: "#f3ede3" },
              }}
            >
              New
            </Button>

            <Button
              onClick={handleSaveDesign}
              startIcon={<BookmarkBorderIcon />}
              sx={{
                justifyContent: "flex-start",
                bgcolor: "rgba(255,255,255,0.82)",
                color: "#211d18",
                border: "1px solid rgba(33,28,20,0.08)",
                fontWeight: 700,
                textTransform: "none",
                borderRadius: 3,
                py: 1,
                "&:hover": { bgcolor: "#f3ede3" },
              }}
            >
              Save
            </Button>

            <Button
              onClick={handleSaveAndShare}
              startIcon={<IosShareIcon />}
              sx={{
                justifyContent: "flex-start",
                bgcolor: "rgba(255,255,255,0.82)",
                color: "#211d18",
                border: "1px solid rgba(33,28,20,0.08)",
                fontWeight: 700,
                textTransform: "none",
                borderRadius: 3,
                py: 1,
                "&:hover": { bgcolor: "#f3ede3" },
              }}
            >
              Share
            </Button>

            <Button
              onClick={handleBuyNow}
              endIcon={<CallMadeIcon />}
              sx={{
                bgcolor: "#171411",
                color: "#fff9f1",
                fontWeight: 800,
                textTransform: "none",
                borderRadius: 3,
                py: 1,
                "&:hover": { bgcolor: "#2d271f" },
              }}
            >
              Buy Now
            </Button>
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
