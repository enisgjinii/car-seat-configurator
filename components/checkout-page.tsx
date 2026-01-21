"use client"

import ContentCopyIcon from "@mui/icons-material/ContentCopy"
import DownloadIcon from "@mui/icons-material/Download"
import SaveIcon from "@mui/icons-material/Save"
import ShareIcon from "@mui/icons-material/Share"
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart"
import {
  Alert,
  Box,
  Button,
  Card,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material"
import { useState } from "react"

interface CheckoutPageProps {
  vehicleInfo: {
    brand: string
    model: string
    year: string
  }
  totalPrice: number
  onBack: () => void
}

// Moved to outer scope to satisfy unicorn/consistent-function-scoping
const handleBuyNow = () => {
  globalThis.open("https://myseat.com/checkout", "_blank", "noopener,noreferrer")
}

export function CheckoutPage({ vehicleInfo, totalPrice, onBack }: CheckoutPageProps) {
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [shareDialogOpen, setShareDialogOpen] = useState(false)
  const [snackbar, setSnackbar] = useState<{
    open: boolean
    message: string
    severity: "success" | "info"
  }>({ open: false, message: "", severity: "info" })

  const handleSaveDesign = () => {
    setSaveDialogOpen(true)
  }

  const handleShareDesign = () => {
    setShareDialogOpen(true)
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(globalThis.location.href)
    setSnackbar({ open: true, message: "Link copied to clipboard!", severity: "success" })
    setShareDialogOpen(false)
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        p: 4,
        bgcolor: "background.default",
      }}
    >
      <Card
        sx={{
          maxWidth: 600,
          width: "100%",
          p: 4,
          borderRadius: 4,
          boxShadow: 4,
        }}
      >
        {/* Header */}
        <Typography variant="h4" fontWeight={700} textAlign="center" gutterBottom>
          Your Custom Seat Design
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" textAlign="center" sx={{ mb: 4 }}>
          {vehicleInfo.brand} {vehicleInfo.model} {vehicleInfo.year}
        </Typography>

        {/* 3D Seat Preview Placeholder */}
        <Box
          sx={{
            width: "100%",
            height: 250,
            bgcolor: "grey.100",
            borderRadius: 3,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mb: 4,
            border: 1,
            borderColor: "divider",
          }}
        >
          <Typography variant="body1" color="text.secondary">
            3D Seat Preview
          </Typography>
        </Box>

        {/* Price */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 4,
            p: 2,
            bgcolor: "primary.light",
            borderRadius: 2,
          }}
        >
          <Typography variant="subtitle1" fontWeight={600}>
            Total Price
          </Typography>
          <Typography variant="h5" fontWeight={700} color="primary.main">
            ${totalPrice}
          </Typography>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Button
            variant="contained"
            size="large"
            startIcon={<ShoppingCartIcon />}
            onClick={handleBuyNow}
            sx={{
              py: 1.5,
              borderRadius: 3,
              fontWeight: 700,
              textTransform: "none",
              fontSize: 16,
            }}
          >
            Buy Now
          </Button>

          <Box sx={{ display: "flex", gap: 2 }}>
            <Button
              variant="outlined"
              fullWidth
              startIcon={<SaveIcon />}
              onClick={handleSaveDesign}
              sx={{ textTransform: "none", borderRadius: 2, py: 1.25 }}
            >
              Save Design
            </Button>
            <Button
              variant="outlined"
              fullWidth
              startIcon={<ShareIcon />}
              onClick={handleShareDesign}
              sx={{ textTransform: "none", borderRadius: 2, py: 1.25 }}
            >
              Share Design
            </Button>
          </Box>

          <Button
            variant="text"
            onClick={onBack}
            sx={{ mt: 2, textTransform: "none", color: "text.secondary" }}
          >
            ← Back to Configurator
          </Button>
        </Box>

        {/* Disclaimer */}
        <Typography
          variant="caption"
          color="text.secondary"
          textAlign="center"
          sx={{ display: "block", mt: 4 }}
        >
          Final product colours and design details may vary slightly depending on vehicle make and
          seat style.
        </Typography>
      </Card>

      {/* Save Design Dialog */}
      <Dialog open={saveDialogOpen} onClose={() => setSaveDialogOpen(false)}>
        <DialogTitle>Save Your Design</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Create an account to save your design and access it later.
          </Typography>
          <TextField fullWidth label="Email" type="email" sx={{ mb: 2 }} />
          <TextField fullWidth label="Password" type="password" />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSaveDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              setSnackbar({ open: true, message: "Design saved!", severity: "success" })
              setSaveDialogOpen(false)
            }}
          >
            Create Account & Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Share Design Dialog */}
      <Dialog open={shareDialogOpen} onClose={() => setShareDialogOpen(false)}>
        <DialogTitle>Share Your Design</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Share your custom seat design with others.
          </Typography>
          <Box sx={{ display: "flex", gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<ContentCopyIcon />}
              onClick={handleCopyLink}
              fullWidth
            >
              Copy Link
            </Button>
            <Button variant="outlined" startIcon={<DownloadIcon />} fullWidth>
              Download Image
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  )
}
