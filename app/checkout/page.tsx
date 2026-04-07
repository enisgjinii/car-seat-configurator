"use client"

import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder"
import CallMadeIcon from "@mui/icons-material/CallMade"
import IosShareIcon from "@mui/icons-material/IosShare"
import RestartAltIcon from "@mui/icons-material/RestartAlt"
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Snackbar,
  Typography,
} from "@mui/material"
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

function SectionFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card
      sx={{
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "none",
        borderRadius: { xs: 2, sm: 2.5 },
      }}
    >
      <CardContent
        sx={{
          p: { xs: 1.25, sm: 1.5, md: 2 },
          "&:last-child": { pb: { xs: 1.25, sm: 1.5, md: 2 } },
        }}
      >
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ letterSpacing: "0.1em", fontSize: "0.62rem", textTransform: "uppercase" }}
        >
          {title}
        </Typography>
        <Box sx={{ mt: 0.75 }}>{children}</Box>
      </CardContent>
    </Card>
  )
}

function CheckoutPageFallback() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "background.default",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <CircularProgress />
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
          bgcolor: "background.default",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  if (error || !data) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "background.default",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
          px: 3,
        }}
      >
        <Typography
          variant="h5"
          fontWeight={700}
          sx={{ textAlign: "center", fontSize: { xs: "1.1rem", sm: "1.5rem" } }}
        >
          {error || "Something went wrong."}
        </Typography>
        <Button onClick={handleStartNewDesign} variant="contained" sx={{ px: 3.5, py: 1.1 }}>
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
        minHeight: "100dvh",
        bgcolor: "background.default",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <CheckoutHeader onBack={handleBackToConfigurator} />

      <Box
        sx={{
          px: { xs: 1, sm: 1.5, lg: 4 },
          py: { xs: 1, sm: 1.5, lg: 3 },
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "320px minmax(0, 1fr)" },
          gap: { xs: 1, sm: 1.5, lg: 2 },
          alignItems: "start",
          maxWidth: 1200,
          mx: "auto",
          width: "100%",
        }}
      >
        {/* Left Column: Build Info + Materials */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: { xs: 1, sm: 1.5, lg: 2 },
            order: { xs: 2, md: 1 },
          }}
        >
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

        {/* Right Column: Preview + Actions */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: { xs: 1, sm: 1.5, lg: 2 },
            order: { xs: 1, md: 2 },
          }}
        >
          <Card
            sx={{
              border: "1px solid",
              borderColor: "divider",
              boxShadow: "none",
              borderRadius: { xs: 2, sm: 2.5 },
            }}
          >
            <CardContent
              sx={{
                p: { xs: 1.25, sm: 1.5, md: 2 },
                "&:last-child": { pb: { xs: 1.25, sm: 1.5, md: 2 } },
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                  mb: 1,
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      letterSpacing: "0.1em",
                      fontSize: "0.62rem",
                      textTransform: "uppercase",
                    }}
                  >
                    Preview
                  </Typography>
                  <Typography
                    sx={{
                      mt: 0.2,
                      fontSize: { xs: "0.92rem", sm: "1rem", md: "1.1rem" },
                      fontWeight: 800,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {vehicleInfo.brand} {vehicleInfo.model}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    px: { xs: 1, sm: 1.1 },
                    py: { xs: 0.6, sm: 0.8 },
                    borderRadius: 2,
                    bgcolor: "grey.900",
                    color: "white",
                    border: "1px solid",
                    borderColor: "grey.800",
                    flexShrink: 0,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "0.52rem",
                      letterSpacing: "0.1em",
                      color: "grey.400",
                      textTransform: "uppercase",
                      lineHeight: 1,
                    }}
                  >
                    Total
                  </Typography>
                  <Typography
                    sx={{
                      mt: 0.15,
                      fontSize: { xs: "1.15rem", sm: "1.3rem", md: "1.5rem" },
                      fontWeight: 900,
                      letterSpacing: "-0.03em",
                      lineHeight: 1.1,
                    }}
                  >
                    ${totalPrice.toLocaleString()}
                  </Typography>
                </Box>
              </Box>

              <PreviewSection
                partColors={partColors}
                headrestDecalSettings={headrestDecalSettings}
              />

              {validShots.length > 0 ? (
                <Box
                  sx={{
                    mt: 0.75,
                    display: "grid",
                    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                    gap: { xs: 0.5, sm: 1 },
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
                        height: { xs: 52, sm: 72, lg: 92 },
                        objectFit: "cover",
                        borderRadius: 1,
                        border: "1px solid",
                        borderColor: "divider",
                      }}
                    />
                  ))}
                </Box>
              ) : null}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, minmax(0, 1fr))" },
              gap: { xs: 0.5, sm: 1 },
            }}
          >
            <Button
              onClick={handleStartNewDesign}
              startIcon={<RestartAltIcon sx={{ fontSize: { xs: 16, sm: 20 } }} />}
              variant="outlined"
              sx={{
                justifyContent: "flex-start",
                py: { xs: 0.75, sm: 1 },
                fontSize: { xs: "0.72rem", sm: "0.82rem" },
                borderRadius: { xs: 1.5, sm: 2 },
              }}
            >
              New
            </Button>

            <Button
              onClick={handleSaveDesign}
              startIcon={<BookmarkBorderIcon sx={{ fontSize: { xs: 16, sm: 20 } }} />}
              variant="outlined"
              sx={{
                justifyContent: "flex-start",
                py: { xs: 0.75, sm: 1 },
                fontSize: { xs: "0.72rem", sm: "0.82rem" },
                borderRadius: { xs: 1.5, sm: 2 },
              }}
            >
              Save
            </Button>

            <Button
              onClick={handleSaveAndShare}
              startIcon={<IosShareIcon sx={{ fontSize: { xs: 16, sm: 20 } }} />}
              variant="outlined"
              sx={{
                justifyContent: "flex-start",
                py: { xs: 0.75, sm: 1 },
                fontSize: { xs: "0.72rem", sm: "0.82rem" },
                borderRadius: { xs: 1.5, sm: 2 },
              }}
            >
              Share
            </Button>

            <Button
              onClick={handleBuyNow}
              endIcon={<CallMadeIcon sx={{ fontSize: { xs: 16, sm: 20 } }} />}
              variant="contained"
              sx={{
                py: { xs: 0.75, sm: 1 },
                fontSize: { xs: "0.72rem", sm: "0.82rem" },
                borderRadius: { xs: 1.5, sm: 2 },
                bgcolor: "grey.900",
                "&:hover": { bgcolor: "grey.800" },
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
