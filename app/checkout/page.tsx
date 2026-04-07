"use client"

import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder"
import CallMadeIcon from "@mui/icons-material/CallMade"
import CheckIcon from "@mui/icons-material/Check"
import CloseIcon from "@mui/icons-material/Close"
import ContentCopyIcon from "@mui/icons-material/ContentCopy"
import ExpandMoreIcon from "@mui/icons-material/ExpandMore"
import IosShareIcon from "@mui/icons-material/IosShare"
import RestartAltIcon from "@mui/icons-material/RestartAlt"
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Collapse,
  Dialog,
  IconButton,
  InputAdornment,
  Slide,
  Snackbar,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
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

function SectionFrame({
  title,
  children,
  collapsible = false,
  defaultExpanded = true,
}: {
  title: string
  children: ReactNode
  collapsible?: boolean
  defaultExpanded?: boolean
}) {
  const [expanded, setExpanded] = useState(defaultExpanded)

  return (
    <Card
      sx={{
        border: "none",
        boxShadow: { xs: "none", sm: "0 2px 20px rgba(0,0,0,0.06)" },
        borderRadius: { xs: 2.5, sm: 3 },
        overflow: "hidden",
      }}
    >
      <CardContent
        sx={{
          p: { xs: 1.5, sm: 2, md: 2.5 },
          "&:last-child": { pb: { xs: 1.5, sm: 2, md: 2.5 } },
        }}
      >
        <Box
          onClick={collapsible ? () => setExpanded((v) => !v) : undefined}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: collapsible ? "pointer" : "default",
            userSelect: "none",
          }}
        >
          <Typography
            variant="caption"
            color="text.disabled"
            sx={{
              letterSpacing: "0.12em",
              fontSize: "0.6rem",
              textTransform: "uppercase",
              fontWeight: 600,
            }}
          >
            {title}
          </Typography>
          {collapsible && (
            <ExpandMoreIcon
              sx={{
                fontSize: 18,
                color: "text.disabled",
                transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 0.25s ease",
              }}
            />
          )}
        </Box>
        <Collapse in={!collapsible || expanded} timeout={280}>
          <Box sx={{ mt: 1 }}>{children}</Box>
        </Collapse>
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
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down("md"))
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
  const [shareExpanded, setShareExpanded] = useState(false)
  const [shareUrl, setShareUrl] = useState("")
  const [shareCopied, setShareCopied] = useState(false)
  const [lightboxImg, setLightboxImg] = useState<string | null>(null)
  const [mobileBarVisible, setMobileBarVisible] = useState(false)
  const [activeThumbIndex, setActiveThumbIndex] = useState(0)

  // Keep desktop as a fixed viewport shell; on mobile allow natural document scrolling.
  useEffect(() => {
    const rootEl = document.documentElement

    const writeHeight = () => {
      const h = window.visualViewport ? window.visualViewport.height : window.innerHeight
      rootEl.style.setProperty("--checkout-vh", `${h}px`)
    }

    // Write immediately — synchronous before paint
    writeHeight()

    const vv = window.visualViewport
    if (vv) {
      vv.addEventListener("resize", writeHeight)
      vv.addEventListener("scroll", writeHeight)
    }
    window.addEventListener("resize", writeHeight)

    const prevHtmlOverflow = rootEl.style.overflow
    const prevHtmlHeight = rootEl.style.height
    const prevBodyOverflow = document.body.style.overflow
    const prevBodyHeight = document.body.style.height

    if (!isMobile) {
      rootEl.style.overflow = "hidden"
      rootEl.style.height = "100%"
      document.body.style.overflow = "hidden"
      document.body.style.height = "100%"
    }

    return () => {
      rootEl.style.overflow = prevHtmlOverflow
      rootEl.style.height = prevHtmlHeight
      document.body.style.overflow = prevBodyOverflow
      document.body.style.height = prevBodyHeight
      rootEl.style.removeProperty("--checkout-vh")
      if (vv) {
        vv.removeEventListener("resize", writeHeight)
        vv.removeEventListener("scroll", writeHeight)
      }
      window.removeEventListener("resize", writeHeight)
    }
  }, [isMobile])

  // Animate mobile bottom bar in after mount
  useEffect(() => {
    if (isMobile) {
      const timer = setTimeout(() => setMobileBarVisible(true), 400)
      return () => clearTimeout(timer)
    }
  }, [isMobile])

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
    // Prefer browser back to preserve scroll/state; fall back to pushing home
    if (globalThis.window !== undefined && globalThis.history.length > 1) {
      router.back()
    } else {
      router.push("/")
    }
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

  const copyTextToClipboard = useCallback(async (text: string): Promise<boolean> => {
    if (!text) return false

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        return true
      }
    } catch {
      // fall through to legacy/fallback strategies
    }

    try {
      const textarea = document.createElement("textarea")
      textarea.value = text
      textarea.style.position = "fixed"
      textarea.style.opacity = "0"
      textarea.style.pointerEvents = "none"
      document.body.append(textarea)
      textarea.focus()
      textarea.select()
      const copied = document.execCommand("copy")
      textarea.remove()
      if (copied) return true
    } catch {
      // fall through to prompt fallback
    }

    try {
      globalThis.prompt("Copy this design link", text)
      return true
    } catch {
      return false
    }
  }, [])

  const handleCopyShareUrl = useCallback(
    async (url: string) => {
      const copied = await copyTextToClipboard(url)
      if (copied) {
        setShareCopied(true)
        setTimeout(() => setShareCopied(false), 2500)
        return
      }

      setSnackbar({ open: true, severity: "error", message: "Could not copy link." })
    },
    [copyTextToClipboard]
  )

  const handleSaveAndShare = useCallback(async () => {
    if (!data) return

    handleSaveDesign()
    const url = getCheckoutShareUrl(data)
    setShareUrl(url)
    setShareCopied(false)

    // Validate generated URL payload before attempting to share.
    try {
      const parsedUrl = new URL(url)
      const encodedConfig = parsedUrl.searchParams.get(CHECKOUT_SHARE_QUERY_PARAM)
      if (!encodedConfig || !decodeCheckoutDataFromShare(encodedConfig)) {
        setShareExpanded(true)
        setSnackbar({
          open: true,
          severity: "error",
          message: "Could not generate a valid share link. Please try again.",
        })
        return
      }
    } catch {
      setShareExpanded(true)
      setSnackbar({ open: true, severity: "error", message: "Could not copy link." })
      return
    }

    // On devices with native share support, try native share first.
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({
          title: "MySeat Custom Design",
          text: "Check out my custom seat setup.",
          url,
        })
        setShareExpanded(false)
        setSnackbar({
          open: true,
          severity: "success",
          message: "Design shared successfully.",
        })
        return
      }
    } catch (error_) {
      if (error_ instanceof DOMException && error_.name === "AbortError") {
        return
      }
    }

    const copied = await copyTextToClipboard(url)
    if (copied) {
      setShareCopied(true)
      setTimeout(() => setShareCopied(false), 2500)
      setShareExpanded(!isMobile)
      setSnackbar({
        open: true,
        severity: "info",
        message: "Share link copied to clipboard.",
      })
      return
    }

    // Last fallback: reveal inline share panel so users can copy manually.
    setShareExpanded(true)
    setSnackbar({
      open: true,
      severity: "error",
      message: "Sharing is unavailable on this device. Copy the link manually.",
    })
  }, [data, handleSaveDesign, copyTextToClipboard, isMobile])

  const handleBuyNow = useCallback(() => {
    if (!data) return

    const checkoutUrl = new URL("https://myseat.com/checkout")
    checkoutUrl.searchParams.set(CHECKOUT_SHARE_QUERY_PARAM, encodeCheckoutDataForShare(data))

    const opened = globalThis.open(checkoutUrl.toString(), "_blank", "noopener,noreferrer")
    if (!opened) {
      globalThis.location.assign(checkoutUrl.toString())
    }
  }, [data])

  // Mobile icon button style
  const mobileIconBtnSx = {
    width: 38,
    height: 38,
    borderRadius: "10px",
    bgcolor: "rgba(255,255,255,0.12)",
    border: "1px solid rgba(255,255,255,0.15)",
    color: "rgba(255,255,255,0.85)",
    flexShrink: 0,
    "& svg": { fontSize: 17 },
    "&:hover": { bgcolor: "rgba(255,255,255,0.2)", color: "white" },
    "&:active": { transform: "scale(0.93)" },
    transition: "all 0.15s ease",
  } as const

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
        minHeight: { xs: "100dvh", md: "unset" },
        height: { xs: "auto", md: "var(--checkout-vh, 100dvh)" },
        bgcolor: "background.default",
        display: "grid",
        gridTemplateRows: { xs: "auto auto", md: "auto 1fr" },
        overflow: { xs: "visible", md: "hidden" },
        position: { xs: "relative", md: "fixed" },
        top: { md: 0 },
        left: { md: 0 },
        right: { md: 0 },
      }}
    >
      <CheckoutHeader onBack={handleBackToConfigurator} />

      <Box
        sx={{
          minHeight: 0,
          overflowY: { xs: "visible", md: "hidden" },
          overflowX: "hidden",
          px: { xs: 1, sm: 2.5, lg: 5 },
          pt: { xs: 1, sm: 2, lg: 2.5 },
          pb: { xs: 7, sm: 1.5, lg: 2 },
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "320px minmax(0, 1fr)" },
          gridTemplateRows: { xs: "auto", md: "1fr" },
          gap: { xs: 1, sm: 2, lg: 2.5 },
          alignItems: "stretch",
          width: "100%",
        }}
      >
        {/* Left Column: Build Info + Materials */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: { xs: 1, sm: 2 },
            order: { xs: 2, md: 1 },
            alignSelf: "stretch",
            minHeight: 0,
          }}
        >
          <SectionFrame title="Build" collapsible={isMobile} defaultExpanded={!isMobile}>
            <VehicleInfoTable vehicleInfo={vehicleInfo} seatSelection={seatSelection} />
          </SectionFrame>

          <SectionFrame title="Materials" collapsible={isMobile} defaultExpanded>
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
            gap: { xs: 1, sm: 1.75 },
            order: { xs: 1, md: 2 },
            alignSelf: "stretch",
            minHeight: 0,
          }}
        >
          <Card
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              minHeight: 0,
              border: "none",
              boxShadow: { xs: "none", sm: "0 2px 20px rgba(0,0,0,0.06)" },
              borderRadius: { xs: 0, sm: 3 },
              bgcolor: { xs: "transparent", sm: "background.paper" },
              mx: { xs: -1, sm: 0 },
            }}
          >
            <CardContent
              sx={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                minHeight: 0,
                p: { xs: 1.5, sm: 2, md: 2.5 },
                "&:last-child": { pb: { xs: 1.5, sm: 2, md: 2.5 } },
              }}
            >
              <Box sx={{ flex: 1, minHeight: 0 }}>
                <PreviewSection
                  partColors={partColors}
                  headrestDecalSettings={headrestDecalSettings}
                />
              </Box>

              {/* Thumbnail strip — swipeable on mobile, grid on desktop */}
              {validShots.length > 0 ? (
                <>
                  {/* Mobile: horizontal swipeable strip */}
                  <Box
                    sx={{
                      mt: 1,
                      display: { xs: "flex", sm: "none" },
                      gap: 0.75,
                      overflowX: "auto",
                      scrollSnapType: "x mandatory",
                      WebkitOverflowScrolling: "touch",
                      pb: 0.5,
                      mx: -0.5,
                      px: 0.5,
                      "&::-webkit-scrollbar": { display: "none" },
                      scrollbarWidth: "none",
                    }}
                  >
                    {validShots.slice(0, 4).map((img, i) => (
                      <Box
                        key={i}
                        onClick={() => {
                          setActiveThumbIndex(i)
                          setLightboxImg(img)
                        }}
                        sx={{
                          scrollSnapAlign: "center",
                          flexShrink: 0,
                          width: "28%",
                          height: 72,
                          borderRadius: 1.5,
                          border: "2px solid",
                          borderColor: activeThumbIndex === i ? "grey.800" : "divider",
                          bgcolor: "#f7f7f7",
                          overflow: "hidden",
                          cursor: "zoom-in",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition: "border-color 0.2s, transform 0.2s",
                          "&:active": { transform: "scale(0.95)" },
                        }}
                      >
                        <Box
                          component="img"
                          src={img}
                          alt={`Seat angle ${i + 1}`}
                          sx={{ width: "100%", height: "100%", objectFit: "contain", p: 0.5 }}
                        />
                      </Box>
                    ))}
                  </Box>
                  {/* Dot indicators — mobile only */}
                  <Box
                    sx={{
                      display: { xs: "flex", sm: "none" },
                      justifyContent: "center",
                      gap: 0.5,
                      mt: 0.5,
                    }}
                  >
                    {validShots.slice(0, 4).map((_, i) => (
                      <Box
                        key={i}
                        sx={{
                          width: activeThumbIndex === i ? 16 : 5,
                          height: 5,
                          borderRadius: 3,
                          bgcolor: activeThumbIndex === i ? "grey.800" : "grey.300",
                          transition: "all 0.25s ease",
                        }}
                      />
                    ))}
                  </Box>

                  {/* Desktop: 4-column grid */}
                  <Box
                    sx={{
                      mt: 1,
                      display: { xs: "none", sm: "grid" },
                      gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                      gap: 0.75,
                    }}
                  >
                    {validShots.slice(0, 4).map((img, i) => (
                      <Box
                        key={i}
                        onClick={() => setLightboxImg(img)}
                        sx={{
                          height: "clamp(58px, calc(var(--checkout-vh, 100dvh) * 0.1), 100px)",
                          borderRadius: 1.5,
                          border: "1.5px solid",
                          borderColor: "divider",
                          bgcolor: "#f7f7f7",
                          overflow: "hidden",
                          cursor: "zoom-in",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition: "border-color 0.18s, box-shadow 0.18s",
                          "&:hover": {
                            borderColor: "grey.500",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.10)",
                          },
                        }}
                      >
                        <Box
                          component="img"
                          src={img}
                          alt={`Seat angle ${i + 1}`}
                          sx={{
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                            p: 0.5,
                            display: "block",
                          }}
                        />
                      </Box>
                    ))}
                  </Box>
                </>
              ) : null}

              {/* Action buttons below thumbnails */}
              <Box
                sx={{
                  mt: 1.25,
                  display: { xs: "none", md: "flex" },
                  alignItems: "center",
                  justifyContent: "flex-end",
                  gap: { md: 0.75 },
                  flexWrap: { md: "wrap" },
                }}
              >
                <Button
                  onClick={handleStartNewDesign}
                  startIcon={<RestartAltIcon sx={{ fontSize: 15 }} />}
                  variant="outlined"
                  size="small"
                  sx={{
                    py: { xs: 0.7, sm: 0.5 },
                    px: 1.25,
                    width: { xs: "100%", sm: "auto" },
                    fontSize: { xs: "0.72rem", sm: "0.75rem" },
                    fontWeight: 600,
                    borderRadius: 1.5,
                    border: "1px solid",
                    borderColor: "grey.300",
                    color: "text.primary",
                    whiteSpace: "nowrap",
                    "&:hover": {
                      borderColor: "grey.500",
                      bgcolor: "grey.50",
                      border: "1px solid",
                    },
                  }}
                >
                  New
                </Button>
                <Button
                  onClick={handleSaveDesign}
                  startIcon={<BookmarkBorderIcon sx={{ fontSize: 15 }} />}
                  variant="outlined"
                  size="small"
                  sx={{
                    py: { xs: 0.7, sm: 0.5 },
                    px: 1.25,
                    width: { xs: "100%", sm: "auto" },
                    fontSize: { xs: "0.72rem", sm: "0.75rem" },
                    fontWeight: 600,
                    borderRadius: 1.5,
                    border: "1px solid",
                    borderColor: "grey.300",
                    color: "text.primary",
                    whiteSpace: "nowrap",
                    "&:hover": {
                      borderColor: "grey.500",
                      bgcolor: "grey.50",
                      border: "1px solid",
                    },
                  }}
                >
                  Save
                </Button>
                <Button
                  onClick={handleSaveAndShare}
                  startIcon={<IosShareIcon sx={{ fontSize: 15 }} />}
                  variant="outlined"
                  size="small"
                  sx={{
                    py: { xs: 0.7, sm: 0.5 },
                    px: 1.25,
                    width: { xs: "100%", sm: "auto" },
                    fontSize: { xs: "0.72rem", sm: "0.75rem" },
                    fontWeight: 600,
                    borderRadius: 1.5,
                    border: "1px solid",
                    borderColor: shareExpanded ? "primary.main" : "grey.300",
                    color: shareExpanded ? "primary.main" : "text.primary",
                    bgcolor: shareExpanded ? "primary.50" : "transparent",
                    whiteSpace: "nowrap",
                    "&:hover": {
                      borderColor: "primary.main",
                      bgcolor: "rgba(25,118,210,0.06)",
                      color: "primary.main",
                      border: "1px solid",
                    },
                  }}
                >
                  Share
                </Button>
                <Button
                  onClick={handleBuyNow}
                  endIcon={<CallMadeIcon sx={{ fontSize: 15 }} />}
                  variant="contained"
                  size="small"
                  sx={{
                    py: { xs: 0.7, sm: 0.5 },
                    px: 1.5,
                    width: { xs: "100%", sm: "auto" },
                    fontSize: { xs: "0.72rem", sm: "0.75rem" },
                    fontWeight: 700,
                    borderRadius: 1.5,
                    border: "1px solid transparent",
                    bgcolor: "grey.900",
                    color: "white",
                    whiteSpace: "nowrap",
                    "&:hover": { bgcolor: "grey.800", boxShadow: "0 4px 16px rgba(0,0,0,0.22)" },
                  }}
                >
                  Buy Now
                </Button>
              </Box>

              {/* Inline share panel */}
              <Collapse in={shareExpanded} timeout={240}>
                <Box
                  sx={{
                    mt: 1.25,
                    p: { xs: 1.25, sm: 1.5 },
                    borderRadius: 2,
                    border: "1.5px solid",
                    borderColor: "rgba(25,118,210,0.35)",
                    bgcolor: "rgba(25,118,210,0.06)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.75,
                  }}
                >
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    sx={{
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      color: "text.secondary",
                    }}
                  >
                    Share your design
                  </Typography>
                  <TextField
                    value={shareUrl}
                    size="small"
                    fullWidth
                    InputProps={{
                      readOnly: true,
                      sx: {
                        fontSize: "0.76rem",
                        bgcolor: "background.paper",
                        borderRadius: 1.5,
                        fontFamily: "monospace",
                        "& input": { overflow: "hidden", textOverflow: "ellipsis" },
                      },
                      endAdornment: (
                        <InputAdornment position="end">
                          <Tooltip title={shareCopied ? "Copied!" : "Copy link"} placement="top">
                            <IconButton
                              size="small"
                              onClick={() => handleCopyShareUrl(shareUrl)}
                              sx={{ color: shareCopied ? "success.main" : "text.secondary" }}
                            >
                              {shareCopied ? (
                                <CheckIcon sx={{ fontSize: 16 }} />
                              ) : (
                                <ContentCopyIcon sx={{ fontSize: 16 }} />
                              )}
                            </IconButton>
                          </Tooltip>
                        </InputAdornment>
                      ),
                    }}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.68rem" }}>
                    Anyone with this link can view your exact configuration.
                  </Typography>
                </Box>
              </Collapse>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Mobile sticky bottom action bar */}
      {isMobile && (
        <Slide direction="up" in={mobileBarVisible} timeout={450}>
          <Box
            sx={{
              position: "fixed",
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 35,
              bgcolor: "rgba(20,20,20,0.95)",
              backdropFilter: "blur(24px)",
              borderTop: "1px solid rgba(255,255,255,0.08)",
              pb: "max(10px, env(safe-area-inset-bottom))",
              pt: 1,
              px: 1.5,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {/* Price info */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  sx={{
                    fontSize: "0.58rem",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    color: "rgba(255,255,255,0.5)",
                    lineHeight: 1,
                  }}
                >
                  Total
                </Typography>
                <Typography
                  sx={{
                    fontSize: "1.1rem",
                    fontWeight: 800,
                    color: "white",
                    lineHeight: 1.2,
                  }}
                >
                  ${totalPrice.toLocaleString()}
                </Typography>
              </Box>

              {/* Secondary actions */}
              <IconButton onClick={handleStartNewDesign} size="small" sx={mobileIconBtnSx}>
                <RestartAltIcon />
              </IconButton>
              <IconButton onClick={handleSaveDesign} size="small" sx={mobileIconBtnSx}>
                <BookmarkBorderIcon />
              </IconButton>
              <IconButton onClick={handleSaveAndShare} size="small" sx={mobileIconBtnSx}>
                <IosShareIcon />
              </IconButton>

              {/* Primary CTA */}
              <Button
                onClick={handleBuyNow}
                endIcon={<CallMadeIcon sx={{ fontSize: 15 }} />}
                variant="contained"
                sx={{
                  height: 42,
                  borderRadius: "12px",
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: "0.82rem",
                  px: 2,
                  bgcolor: "white",
                  color: "grey.900",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  boxShadow: "none",
                  "&:hover": { bgcolor: "grey.100", boxShadow: "none" },
                  "&:active": { transform: "scale(0.97)" },
                }}
              >
                Buy Now
              </Button>
            </Box>
          </Box>
        </Slide>
      )}

      {/* Lightbox modal */}
      <Dialog
        open={!!lightboxImg}
        onClose={() => setLightboxImg(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: "background.paper",
            borderRadius: 3,
            overflow: "hidden",
            position: "relative",
          },
        }}
      >
        <IconButton
          onClick={() => setLightboxImg(null)}
          size="small"
          sx={{
            position: "absolute",
            top: 8,
            right: 8,
            zIndex: 1,
            bgcolor: "rgba(0,0,0,0.06)",
            color: "text.primary",
            "&:hover": { bgcolor: "rgba(0,0,0,0.12)" },
          }}
        >
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
        {lightboxImg && (
          <Box
            component="img"
            src={lightboxImg}
            alt="Seat preview"
            sx={{
              width: "100%",
              height: "auto",
              maxHeight: "80vh",
              objectFit: "contain",
              display: "block",
              p: 2,
            }}
          />
        )}
      </Dialog>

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
