"use client"

import ArrowBackIcon from "@mui/icons-material/ArrowBack"
import CheckIcon from "@mui/icons-material/Check"
import ContentCopyIcon from "@mui/icons-material/ContentCopy"
import LockIcon from "@mui/icons-material/Lock"
import SecurityIcon from "@mui/icons-material/Security"
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag"
import StarIcon from "@mui/icons-material/Star"
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser"
import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  Container,
  Divider,
  Grid,
  IconButton,
  Paper,
  Snackbar,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
/**
 * Checkout Page
 *
 * This page retrieves configuration data from sessionStorage and displays
 * a summary before purchase. It matches the "Otom" style reference.
 */

// Define types for stored data
interface VehicleInfo {
  brand: string
  model: string
  year: string
}

interface PartColors {
  center: string
  side: string
  thread: string
  head: string
}

interface ItemDetails {
  vehicleInfo: VehicleInfo
  partColors: PartColors
  seatSelection: string
  totalPrice: number
  seatPreviewImages: string[]
}

const steps = ["Configuration", "Shipping", "Payment"]

export default function CheckoutPage() {
  const router = useRouter()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down("md"))
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<ItemDetails | null>(null)
  const [email, setEmail] = useState("")

  useEffect(() => {
    // Hydration check / Load data
    const stored = sessionStorage.getItem("checkoutData")
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setData(parsed)
      } catch (e) {
        console.error("Failed to parse checkout data", e)
        setError("Invalid checkout data found.")
      }
    } else {
      // Redirect back if no data found?
      // For now just show error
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
          bgcolor: "background.default",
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
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 2,
          p: 2,
        }}
      >
        <Typography variant="h6" color="error">
          {error || "Something went wrong."}
        </Typography>
        <Button variant="contained" onClick={() => router.push("/")}>
          Return to Configurator
        </Button>
      </Box>
    )
  }

  const { vehicleInfo, totalPrice, seatPreviewImages } = data

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f8f9fa", pb: 8 }}>
      {/* Header / Nav */}
      <Paper
        elevation={0}
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          position: "sticky",
          top: 0,
          zIndex: 1100,
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              height: 64,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <IconButton onClick={() => router.back()} size="small">
                <ArrowBackIcon />
              </IconButton>
              <Typography variant="h6" fontWeight={700} sx={{ color: "text.primary" }}>
                MYSEAT
              </Typography>
            </Box>

            {!isMobile && (
              <Box sx={{ width: 400 }}>
                <Stepper activeStep={0} alternativeLabel>
                  {steps.map((label) => (
                    <Step key={label}>
                      <StepLabel>{label}</StepLabel>
                    </Step>
                  ))}
                </Stepper>
              </Box>
            )}

            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <SecurityIcon color="success" fontSize="small" />
              <Typography
                variant="caption"
                fontWeight={600}
                sx={{ display: { xs: "none", sm: "block" } }}
              >
                Secure Checkout
              </Typography>
            </Box>
          </Box>
        </Container>
      </Paper>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Grid container spacing={4}>
          {/* LEFT COLUMN - Order Summary & Details */}
          <Grid item xs={12} md={7}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {/* Product Card */}
              <Card variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
                <Box sx={{ p: 3 }}>
                  <Typography variant="h5" fontWeight={700} gutterBottom>
                    Custom Seat Covers
                  </Typography>
                  <Typography variant="body1" color="text.secondary" gutterBottom>
                    {vehicleInfo.year} {vehicleInfo.brand} {vehicleInfo.model}
                  </Typography>

                  <Box sx={{ display: "flex", gap: 1, mt: 1, mb: 3 }}>
                    <Box
                      sx={{
                        bgcolor: "secondary.main",
                        color: "white",
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 1,
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      PREMIUM LEATHER
                    </Box>
                    <Box
                      sx={{
                        bgcolor: "grey.200",
                        color: "text.primary",
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 1,
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      FULL SET
                    </Box>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  {/* Trust Badges */}
                  <Grid container spacing={2}>
                    <Grid item xs={4}>
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          textAlign: "center",
                          gap: 1,
                        }}
                      >
                        <StarIcon color="warning" />
                        <Typography variant="caption" fontWeight={600}>
                          Top Rated
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={4}>
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          textAlign: "center",
                          gap: 1,
                        }}
                      >
                        <VerifiedUserIcon color="primary" />
                        <Typography variant="caption" fontWeight={600}>
                          Guaranteed Fit
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={4}>
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          textAlign: "center",
                          gap: 1,
                        }}
                      >
                        <Box sx={{ p: 0.5, bgcolor: "success.light", borderRadius: "50%" }}>
                          <CheckIcon color="success" fontSize="small" />
                        </Box>
                        <Typography variant="caption" fontWeight={600}>
                          Free Shipping
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              </Card>

              {/* Express Checkout */}
              <Card variant="outlined" sx={{ borderRadius: 3, p: 3 }}>
                <Typography
                  variant="subtitle2"
                  fontWeight={700}
                  gutterBottom
                  color="text.secondary"
                >
                  EXPRESS CHECKOUT
                </Typography>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={6} sm={4}>
                    <Button
                      variant="contained"
                      fullWidth
                      sx={{ bgcolor: "#5A31F4", "&:hover": { bgcolor: "#4825C9" }, height: 48 }}
                    >
                      ShopPay
                    </Button>
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <Button
                      variant="contained"
                      fullWidth
                      sx={{
                        bgcolor: "#FFC439",
                        color: "black",
                        "&:hover": { bgcolor: "#F4BB29" },
                        height: 48,
                      }}
                    >
                      PayPal
                    </Button>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Button
                      variant="contained"
                      fullWidth
                      sx={{ bgcolor: "black", "&:hover": { bgcolor: "#333" }, height: 48 }}
                    >
                      GPay
                    </Button>
                  </Grid>
                </Grid>

                <Box sx={{ display: "flex", alignItems: "center", gap: 2, my: 3 }}>
                  <Divider sx={{ flex: 1 }} />
                  <Typography variant="caption" color="text.secondary">
                    OR CONTINUE BELOW
                  </Typography>
                  <Divider sx={{ flex: 1 }} />
                </Box>

                {/* Email Input */}
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  Contact Information
                </Typography>
                <TextField
                  fullWidth
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  sx={{ mb: 2 }}
                />
                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={!email}
                  sx={{
                    height: 56,
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: 16,
                  }}
                >
                  Continue to Shipping
                </Button>
              </Card>
            </Box>
          </Grid>

          {/* RIGHT COLUMN - Visuals & Price */}
          <Grid item xs={12} md={5}>
            <Box
              sx={{
                position: "sticky",
                top: 88,
                display: "flex",
                flexDirection: "column",
                gap: 3,
              }}
            >
              {/* Main Preview Image */}
              <Card variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
                <Box
                  sx={{
                    aspectRatio: "4/3",
                    bgcolor: "grey.100",
                    position: "relative",
                  }}
                >
                  {seatPreviewImages && seatPreviewImages.length > 0 ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={seatPreviewImages[0]}
                      alt="Configuration Preview"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <Box
                      sx={{
                        display: "flex",
                        height: "100%",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Typography color="text.secondary">No Preview Available</Typography>
                    </Box>
                  )}
                </Box>
                {/* Thumbnails */}
                {seatPreviewImages && seatPreviewImages.length > 1 && (
                  <Box sx={{ p: 2, display: "flex", gap: 1, overflowX: "auto" }}>
                    {seatPreviewImages.slice(1).map((img, i) => (
                      <Box
                        key={i}
                        sx={{
                          width: 60,
                          height: 60,
                          borderRadius: 1,
                          overflow: "hidden",
                          border: 1,
                          borderColor: "divider",
                          flexShrink: 0,
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img}
                          alt={`view-${i}`}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      </Box>
                    ))}
                  </Box>
                )}
              </Card>

              {/* Price Breakdown */}
              <Card variant="outlined" sx={{ borderRadius: 3, p: 3, bgcolor: "grey.50" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                  <Typography color="text.secondary">Subtotal</Typography>
                  <Typography fontWeight={600}>${totalPrice}</Typography>
                </Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                  <Typography color="text.secondary">Shipping</Typography>
                  <Typography color="success.main" fontWeight={600}>
                    Free
                  </Typography>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Box
                  sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}
                >
                  <Typography variant="h6" fontWeight={700}>
                    Total
                  </Typography>
                  <Box sx={{ textAlign: "right" }}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      USD
                    </Typography>
                    <Typography variant="h4" fontWeight={800}>
                      ${totalPrice}
                    </Typography>
                  </Box>
                </Box>
              </Card>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  )
}
